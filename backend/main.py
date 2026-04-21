import sqlite3
import json
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from app.api.chat import router as chat_router

app = FastAPI(title="TVPK Med API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat_router, prefix="/api/chat")

# ─── Telegram настройки ───────────────────────────────────
TELEGRAM_BOT_TOKEN = "8731013039:AAFiquVv285VGoWCB38mt9IbUNpsX7Nmd8A"
TELEGRAM_CHAT_ID = "6306566705"


# ─── Модели ───────────────────────────────────────────────
class OrderItem(BaseModel):
    id: int
    name: str
    price: int
    quantity: int = 1

class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    items: List[OrderItem]
    group: Optional[str] = None
    block: Optional[str] = None
    room: Optional[str] = None

class NotifyRequest(BaseModel):
    phone: str
    order_id: int
    fio: str
    group: str
    block: str
    room: str
    items: str


# ─── Товары ───────────────────────────────────────────────
@app.get("/api/medicines")
async def get_medicines():
    conn = sqlite3.connect('pharmacy.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM medicines WHERE in_stock = 1")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


# ─── Создать заказ ────────────────────────────────────────
@app.post("/api/orders")
async def create_order(order: OrderCreate):
    if not order.items:
        raise HTTPException(status_code=400, detail="Корзина пустая")

    total = sum(item.price * item.quantity for item in order.items)
    items_json = json.dumps([item.dict() for item in order.items], ensure_ascii=False)

    conn = sqlite3.connect('pharmacy.db')
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO orders (customer_name, customer_phone, items, total_price) VALUES (?, ?, ?, ?)",
        (order.customer_name, order.customer_phone, items_json, total)
    )
    order_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return {
        "success": True,
        "order_id": order_id,
        "total": total,
        "message": f"Заявка №{order_id} оформлена! Фельдшер получит уведомление."
    }


# ─── Уведомление фельдшеру через Telegram ─────────────────
@app.post("/api/notify")
async def notify_feldsher(req: NotifyRequest):
    text = (
        f"🏥 *TVPK MED — Новая заявка №{req.order_id}*\n\n"
        f"👤 *ФИО:* {req.fio}\n"
        f"📚 *Группа:* {req.group}\n"
        f"🏢 *Блок:* {req.block}\n"
        f"🚪 *Кабинет:* {req.room}\n\n"
        f"💊 *Препараты:*\n{req.items}\n\n"
        f"⏰ Пожалуйста, подойдите в кабинет!"
    )

    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    payload = {
        "chat_id": TELEGRAM_CHAT_ID,
        "text": text,
        "parse_mode": "Markdown"
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(url, json=payload)
            result = resp.json()
            if result.get("ok"):
                return {"success": True}
            else:
                print(f"[Telegram] Ошибка: {result}")
                return {"success": False, "error": result}
    except Exception as e:
        print(f"[Telegram] Исключение: {e}")
        return {"success": False, "error": str(e)}


# ─── Список заказов ───────────────────────────────────────
@app.get("/api/orders")
async def get_orders():
    conn = sqlite3.connect('pharmacy.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM orders ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()
    result = []
    for row in rows:
        r = dict(row)
        r['items'] = json.loads(r['items'])
        result.append(r)
    return result


# ─── Обновить статус заказа ───────────────────────────────
@app.patch("/api/orders/{order_id}/status")
async def update_order_status(order_id: int, status: str):
    allowed = ['new', 'confirmed', 'ready', 'delivered', 'cancelled']
    if status not in allowed:
        raise HTTPException(status_code=400, detail=f"Статус должен быть одним из: {allowed}")

    conn = sqlite3.connect('pharmacy.db')
    cursor = conn.cursor()
    cursor.execute("UPDATE orders SET status = ? WHERE id = ?", (status, order_id))
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Заказ не найден")
    conn.commit()
    conn.close()
    return {"success": True, "order_id": order_id, "status": status}
#python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000