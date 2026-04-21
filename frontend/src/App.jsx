import React, { useState, useEffect, useRef } from 'react';
import {
  Pill, ShoppingCart, Search, Plus, Send, User, Bot,
  Trash2, X, Phone, CheckCircle, Minus, Package,
  AlertTriangle, MapPin, Users, Hash
} from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const FELDSHER_PHONE = "87080928272";

const CATEGORY_COLORS = {
  'обезболивающие': 'from-red-400 to-rose-500',
  'кашель':         'from-cyan-400 to-blue-500',
  'насморк':        'from-sky-400 to-indigo-500',
  'витамины':       'from-yellow-400 to-orange-500',
  'пищеварение':    'from-green-400 to-emerald-500',
  'аллергия':       'from-purple-400 to-violet-500',
  'успокоительные': 'from-teal-400 to-cyan-500',
  'спазмолитики':   'from-pink-400 to-rose-500',
};

const MEDICINE_PHOTOS = {
  'Парацетамол':          '/med_images/med_paracetamol.jpg',
  'Нурофен':              '/med_images/med_nurofen.jpg',
  'Аспирин':              '/med_images/med_aspirin.jpg',
  'Мукалтин':             '/med_images/med_mukaltin.jpg',
  'Амброксол':            '/med_images/med_ambroxol.jpg',
  'Називин':              '/med_images/med_spray.jpg',
  'Аквамарис':            '/med_images/med_aquamaris.jpg',
  'Витамин C':            '/med_images/med_vitaminc.jpg',
  'Витамин D3':           '/med_images/med_vitamind.jpg',
  'Омега-3':              '/med_images/med_omega.jpg',
  'Активированный уголь': '/med_images/med_charcoal.jpg',
  'Смекта':               '/med_images/med_smecta.jpg',
  'Лоратадин':            '/med_images/med_loratadin.jpg',
  'Зиртек':               '/med_images/med_zirtec.jpg',
  'Но-Шпа':               '/med_images/med_noshpa.jpg',
  'Валерьяна':            '/med_images/med_valerian.jpg',
};

/* ── Product Image ── */
function ProductImage({ product }) {
  const [failed, setFailed] = useState(false);
  const gradient = CATEGORY_COLORS[product.category] || 'from-slate-400 to-slate-600';
  const photoUrl = MEDICINE_PHOTOS[product.name];
  if (failed || !photoUrl) {
    return (
      <div className={`w-full h-36 bg-gradient-to-br ${gradient} flex items-center justify-center`}>
        <Pill size={40} className="text-white opacity-80" />
      </div>
    );
  }
  return (
    <img src={photoUrl} alt={product.name} onError={() => setFailed(true)}
      className="w-full h-36 object-contain p-3" loading="lazy" />
  );
}

/* ── SOS Modal ── */
function SosModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="bg-gradient-to-r from-red-600 to-red-500 p-6 text-white text-center">
          <AlertTriangle size={44} className="mx-auto mb-2 animate-pulse" />
          <h2 className="text-2xl font-black">ЭКСТРЕННАЯ ПОМОЩЬ</h2>
          <p className="text-red-100 text-sm mt-1">TVPK — Медициналық кабинет</p>
        </div>
        <div className="p-5 space-y-3">
          <a href={`tel:${FELDSHER_PHONE}`}
            className="flex items-center justify-center gap-3 w-full bg-red-600 hover:bg-red-700 active:scale-95 text-white rounded-2xl py-4 font-black text-base transition shadow-lg shadow-red-200">
            <Phone size={22} /> Вызвать фельдшера TVPK
          </a>
          <p className="text-center text-xs text-slate-400 font-semibold">{FELDSHER_PHONE}</p>
          <div className="border-t border-slate-100 pt-3">
            <a href="tel:103"
              className="flex items-center justify-center gap-3 w-full bg-orange-500 hover:bg-orange-600 active:scale-95 text-white rounded-2xl py-4 font-black text-base transition shadow-lg shadow-orange-200">
              🚑 Вызвать скорую помощь
            </a>
            <p className="text-center text-xs text-slate-400 font-semibold mt-2">Номер 103</p>
          </div>
          <button onClick={onClose}
            className="w-full bg-slate-100 text-slate-500 rounded-2xl py-3 font-bold text-sm hover:bg-slate-200 transition">
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Order Modal ── */
function OrderModal({ cart, onClose, onSuccess }) {
  const [fio, setFio] = useState('');
  const [group, setGroup] = useState('');
  const [block, setBlock] = useState('');
  const [room, setRoom] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(null);

  const isValid = fio.trim() && group.trim() && block && room.trim();
  const blocks = ['1 блок', '2 блок', '3 блок'];

  const handleSubmit = async () => {
    if (!isValid) return;
    setLoading(true);
    try {
      const items = cart.map(item => ({
        id: item.id, name: item.name, price: item.price, quantity: item.qty || 1,
      }));

      const res = await axios.post(`${API_URL}/api/orders`, {
        customer_name: fio,
        customer_phone: `Группа: ${group} | Блок: ${block} | Кабинет №${room}`,
        items,
      });

      // Отправляем уведомление фельдшеру через backend
      const itemsList = cart.map(i => `${i.name} x${i.qty || 1}`).join(', ');
      await axios.post(`${API_URL}/api/notify`, {
        phone: FELDSHER_PHONE,
        order_id: res.data.order_id,
        fio,
        group,
        block,
        room,
        items: itemsList,
      }).catch(() => {});

      setDone(res.data);
      setTimeout(() => { onSuccess(); onClose(); }, 3500);
    } catch {
      setDone({ error: true });
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-md overflow-hidden max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-blue-500 p-5 text-white flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-lg font-black">Заявка фельдшеру</h2>
            <p className="text-blue-100 text-xs mt-0.5">{cart.length} препарат(а) • TVPK MED</p>
          </div>
          <button onClick={onClose}
            className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center hover:bg-white/30 transition">
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          {done ? (
            <div className="p-8 text-center">
              {done.error ? (
                <>
                  <div className="text-4xl mb-3">❌</div>
                  <p className="font-bold text-red-600">Ошибка при отправке</p>
                  <p className="text-slate-400 text-sm mt-2">Проверьте соединение с сервером</p>
                </>
              ) : (
                <>
                  <CheckCircle size={56} className="text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-black text-slate-800 mb-2">Заявка №{done.order_id} отправлена!</h3>
                  <p className="text-slate-500 text-sm mb-3">Фельдшер получил уведомление</p>
                  <div className="bg-green-50 border border-green-200 rounded-2xl p-3 text-sm text-green-700 font-semibold">
                    📲 Уведомление отправлено фельдшеру
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="p-5 space-y-4">
              {/* Препараты */}
              <div className="bg-slate-50 rounded-2xl p-4 space-y-2 max-h-28 overflow-y-auto">
                {cart.map((item, i) => (
                  <div key={i} className="flex justify-between items-center text-sm">
                    <span className="text-slate-700 font-semibold">{item.name}</span>
                    <span className="text-slate-400">{item.qty || 1} шт.</span>
                  </div>
                ))}
              </div>

              {/* ФИО */}
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                  <User size={11} /> ФИО студента *
                </label>
                <input value={fio} onChange={e => setFio(e.target.value)}
                  placeholder="Иванов Иван Иванович"
                  className="w-full bg-slate-100 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:bg-white focus:ring-2 focus:ring-blue-200 transition" />
              </div>

              {/* Группа */}
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                  <Users size={11} /> Группа *
                </label>
                <input value={group} onChange={e => setGroup(e.target.value)}
                  placeholder="Например: ИС-23-1"
                  className="w-full bg-slate-100 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:bg-white focus:ring-2 focus:ring-blue-200 transition" />
              </div>

              {/* Блок */}
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                  <MapPin size={11} /> Блок здания *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {blocks.map(b => (
                    <button key={b} onClick={() => setBlock(b)}
                      className={`py-3 rounded-xl font-black text-sm transition border-2 ${
                        block === b
                          ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200'
                          : 'bg-slate-100 text-slate-600 border-transparent hover:border-blue-200 hover:bg-blue-50'
                      }`}>
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Кабинет */}
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                  <Hash size={11} /> Номер кабинета *
                </label>
                <input value={room} onChange={e => setRoom(e.target.value)}
                  placeholder="Например: 214"
                  inputMode="numeric"
                  className="w-full bg-slate-100 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:bg-white focus:ring-2 focus:ring-blue-200 transition" />
              </div>

              {/* Инфо */}
              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-3 flex items-start gap-2.5">
                <span className="text-base shrink-0">📲</span>
                <p className="text-xs text-blue-600 font-semibold leading-relaxed">
                  Фельдшер получит уведомление с вашим местонахождением и списком препаратов
                </p>
              </div>

              <button onClick={handleSubmit} disabled={loading || !isValid}
                className="w-full bg-blue-600 text-white rounded-xl py-4 font-black text-sm uppercase tracking-widest hover:bg-blue-700 transition disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]">
                {loading ? 'Отправляем...' : 'Отправить заявку фельдшеру'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Cart Panel ── */
function CartPanel({ cart, onClose, onChangeQty, onRemove, onCheckout }) {
  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white w-full max-w-sm h-full flex flex-col shadow-2xl">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black text-slate-800">Список заявки</h2>
            <p className="text-slate-400 text-xs">{cart.length} препарат(а)</p>
          </div>
          <button onClick={onClose} className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center hover:bg-slate-200 transition">
            <X size={18} />
          </button>
        </div>
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-300 gap-4">
            <ShoppingCart size={56} />
            <p className="font-bold">Список пуст</p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.map((item, i) => (
                <div key={i} className="flex gap-3 items-center bg-slate-50 rounded-2xl p-3">
                  <div className={`w-11 h-11 bg-gradient-to-br ${CATEGORY_COLORS[item.category] || 'from-slate-400 to-slate-500'} rounded-xl flex items-center justify-center shrink-0`}>
                    <Pill size={18} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">{item.name}</p>
                    <p className="text-slate-400 text-xs">{item.category}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => onChangeQty(i, -1)} className="w-7 h-7 bg-white border border-slate-200 rounded-lg flex items-center justify-center hover:bg-slate-100 transition">
                      <Minus size={12} />
                    </button>
                    <span className="font-black text-sm w-5 text-center">{item.qty || 1}</span>
                    <button onClick={() => onChangeQty(i, 1)} className="w-7 h-7 bg-white border border-slate-200 rounded-lg flex items-center justify-center hover:bg-slate-100 transition">
                      <Plus size={12} />
                    </button>
                    <button onClick={() => onRemove(i)} className="w-7 h-7 bg-red-50 text-red-400 rounded-lg flex items-center justify-center hover:bg-red-100 transition ml-1">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-5 border-t border-slate-100">
              <button onClick={onCheckout}
                className="w-full bg-blue-600 text-white rounded-xl py-4 font-black text-sm uppercase tracking-widest hover:bg-blue-700 transition active:scale-[0.98]">
                📋 Оформить заявку
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Chat Panel Component ── */
function ChatPanel({ messages, input, setInput, onSend, chatLoading }) {
  const scrollRef = useRef(null);
  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  const hints = ['голова болит', 'насморк', 'кашель', 'витамины'];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex items-center gap-3 shrink-0">
        <div className="w-10 h-10 bg-gradient-to-tr from-blue-700 to-blue-400 rounded-2xl flex items-center justify-center text-white shadow-md shadow-blue-100 shrink-0">
          <Pill size={20} strokeWidth={2.5} />
        </div>
        <div>
          
          <h1 className="text-lg font-black tracking-tighter leading-none text-slate-800">
            TVPK<span className="text-blue-600">MED</span>
          </h1>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">ИИ-Көмекші</p>
        </div>
      </div>

      {/* Hints */}
      <div className="px-4 pt-3 pb-2 flex flex-wrap gap-2 shrink-0">
        {hints.map(h => (
          <button key={h} onClick={() => setInput(h)}
            className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-full text-xs font-bold hover:bg-blue-100 transition">
            {h}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex items-end gap-2 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
              m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-blue-600'
            }`}>
              {m.role === 'user' ? <User size={13} /> : <Bot size={13} />}
            </div>
            <div className={`max-w-[85%] p-3 rounded-2xl text-[13px] leading-relaxed whitespace-pre-line ${
              m.role === 'user'
                ? 'bg-blue-600 text-white rounded-br-none'
                : 'bg-slate-50 border border-slate-100 text-slate-700 rounded-bl-none'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {chatLoading && (
          <div className="flex items-end gap-2">
            <div className="w-7 h-7 rounded-xl bg-slate-100 text-blue-600 flex items-center justify-center">
              <Bot size={13} />
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-2xl rounded-bl-none px-4 py-3 flex gap-1.5">
              {[0,1,2].map(n => (
                <div key={n} className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: `${n*150}ms` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <form onSubmit={onSend} className="p-4 border-t border-slate-50 shrink-0">
        <div className="flex gap-2">
          <input value={input} onChange={e => setInput(e.target.value)}
            className="flex-1 bg-slate-100 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-blue-200 transition placeholder:text-slate-300"
            placeholder="Симптом немесе атауы..." />
          <button type="submit" disabled={chatLoading}
            className="w-11 h-11 bg-blue-600 text-white rounded-xl flex items-center justify-center hover:bg-blue-700 transition active:scale-90 disabled:opacity-40">
            <Send size={17} />
          </button>
        </div>
      </form>
    </div>
  );
}

/* ── Shop Content Component ── */
function ShopContent({ products, loading, search, setSearch, activeCategory, setActiveCategory,
  categories, filtered, cart, addToCart, changeQty, setCartOpen, setSosOpen, totalItems }) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-xl border-b border-slate-100 px-4 py-3 sticky top-0 z-20 shrink-0">
        {/* Row 1 */}
        <div className="flex items-center gap-2 mb-2.5">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-100 rounded-xl py-2.5 pl-9 pr-3 text-sm font-semibold outline-none focus:bg-white focus:ring-2 focus:ring-blue-200 transition placeholder:text-slate-300"
              placeholder="Поиск лекарств..." />
          </div>
          <button onClick={() => setSosOpen(true)}
            className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white px-3 py-2.5 rounded-xl font-black text-xs transition shadow-md shadow-red-200 animate-pulse shrink-0">
            <AlertTriangle size={14} /> SOS
          </button>
          <button onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-1.5 bg-slate-900 text-white px-3 py-2.5 rounded-xl hover:bg-blue-600 transition shadow-md active:scale-95 shrink-0">
            <ShoppingCart size={15} />
            <span className="font-black text-xs hidden sm:block">Заявка</span>
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 rounded-full text-[10px] flex items-center justify-center font-bold border-2 border-white">
                {totalItems}
              </span>
            )}
          </button>
        </div>
        {/* Row 2: filters */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5" style={{ scrollbarWidth: 'none' }}>
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wide whitespace-nowrap transition shrink-0 ${
                activeCategory === cat
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}>
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-5">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-12 h-12 border-4 border-blue-600/10 border-t-blue-600 rounded-full animate-spin" />
            <p className="text-slate-300 font-black uppercase tracking-widest text-xs">Загрузка...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Package size={48} className="text-slate-200" />
            <p className="text-slate-400 font-bold text-sm">Ничего не найдено</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {filtered.map((p) => {
              const inCart = cart.find(i => i.id === p.id);
              return (
                <div key={p.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
                  <div className="relative bg-white border-b border-slate-100">
                    <ProductImage product={p} />
                    <span className="absolute top-2 left-2 bg-green-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                      В наличии
                    </span>
                  </div>
                  <div className="p-3 flex flex-col flex-1">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest mb-0.5">{p.category}</span>
                    <h3 className="font-semibold text-slate-800 text-xs leading-snug mb-1 line-clamp-2">{p.name}</h3>
                    {p.description && (
                      <p className="text-slate-400 text-[10px] line-clamp-2 leading-relaxed mb-2">{p.description}</p>
                    )}
                    <div className="mt-auto">
                      {inCart ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => { const i = cart.findIndex(c => c.id === p.id); changeQty(i, -1); }}
                            className="w-8 h-8 border border-slate-200 rounded-lg flex items-center justify-center hover:bg-slate-100 transition text-slate-600">
                            <Minus size={12} />
                          </button>
                          <span className="font-black text-xs flex-1 text-center">{inCart.qty}</span>
                          <button onClick={() => addToCart(p)}
                            className="w-8 h-8 bg-green-500 text-white rounded-lg flex items-center justify-center hover:bg-green-600 transition">
                            <Plus size={12} />
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => addToCart(p)}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 rounded-lg transition flex items-center justify-center gap-1.5 active:scale-95">
                          <Plus size={13} /> Добавить
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════
   MAIN APP
══════════════════════════ */
export default function App() {
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Сәлем! Мен TVPK Med медициналық кабинетінің ИИ-көмекшісімін.\n\nСимптомдар немесе дәрі аты бойынша іздей аламын. Не мазалайды? 💊' }
  ]);
  const [input, setInput] = useState('');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('все');
  const [cartOpen, setCartOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState('shop'); // 'shop' | 'chat'

  useEffect(() => {
    axios.get(`${API_URL}/api/medicines`)
      .then(res => setProducts(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categories = ['все', ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];

  const filtered = products.filter(p => {
    const matchCat = activeCategory === 'все' || p.category === activeCategory;
    const matchSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleChat = async (e) => {
    e.preventDefault();
    if (!input.trim() || chatLoading) return;
    const userMsg = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    const tempInput = input;
    setInput('');
    setChatLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/chat/chat`, { message: tempInput });
      setMessages(prev => [...prev, { role: 'ai', text: res.data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', text: '❌ Ошибка соединения.' }]);
    }
    setChatLoading(false);
  };

  const addToCart = (product) => {
    setCart(prev => {
      const idx = prev.findIndex(i => i.id === product.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: (updated[idx].qty || 1) + 1 };
        return updated;
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const changeQty = (idx, delta) => {
    setCart(prev => {
      const updated = [...prev];
      const newQty = (updated[idx].qty || 1) + delta;
      if (newQty <= 0) { updated.splice(idx, 1); return updated; }
      updated[idx] = { ...updated[idx], qty: newQty };
      return updated;
    });
  };

  const removeFromCart = (idx) => setCart(prev => prev.filter((_, i) => i !== idx));
  const totalItems = cart.reduce((sum, i) => sum + (i.qty || 1), 0);

  const shopProps = {
    products, loading, search, setSearch, activeCategory, setActiveCategory,
    categories, filtered, cart, addToCart, changeQty, setCartOpen, setSosOpen, totalItems
  };

  const chatProps = { messages, input, setInput, onSend: handleChat, chatLoading };

  return (
    <div className="w-full h-screen bg-[#f8f9fb] overflow-hidden font-sans text-slate-900">

      {/* ════════════════════════════════════
          DESKTOP (md+): two-column layout
      ════════════════════════════════════ */}
      <div className="hidden md:flex h-full">
        <aside className="w-[340px] lg:w-[380px] bg-white border-r border-slate-100 shadow-lg z-10 shrink-0">
          <ChatPanel {...chatProps} />
        </aside>
        <main className="flex-1 overflow-hidden flex flex-col">
          <ShopContent {...shopProps} />
        </main>
      </div>

      {/* ════════════════════════════════════
          MOBILE/TABLET (<md): tab layout
      ════════════════════════════════════ */}
      <div className="flex md:hidden flex-col h-full">
        {/* Top bar (mobile only) */}
        <div className="bg-white border-b border-slate-100 px-4 py-3 flex items-center gap-3 shrink-0 shadow-sm">
          <div className="w-8 h-8 bg-gradient-to-tr from-blue-700 to-blue-400 rounded-xl flex items-center justify-center text-white shrink-0">
            <Pill size={15} strokeWidth={2.5} />
          </div>
          <span className="text-base font-black tracking-tighter text-slate-800 flex-1">
            TVPK<span className="text-blue-600">MED</span>
          </span>
          <button onClick={() => setSosOpen(true)}
            className="flex items-center gap-1 bg-red-600 text-white px-3 py-2 rounded-xl font-black text-xs shadow-md shadow-red-200 animate-pulse shrink-0">
            <AlertTriangle size={13} /> SOS
          </button>
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-hidden">
          {mobileTab === 'shop'
            ? <ShopContent {...shopProps} />
            : <ChatPanel {...chatProps} />
          }
        </div>

        {/* Bottom nav */}
        <nav className="bg-white border-t border-slate-100 flex shrink-0 shadow-[0_-2px_12px_rgba(0,0,0,0.06)]" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <button onClick={() => setMobileTab('shop')}
            className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition ${mobileTab === 'shop' ? 'text-blue-600' : 'text-slate-400'}`}>
            <Package size={22} />
            <span className="text-[10px] font-bold uppercase tracking-wide">Аптека</span>
          </button>
          <button onClick={() => setMobileTab('chat')}
            className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition ${mobileTab === 'chat' ? 'text-blue-600' : 'text-slate-400'}`}>
            <Bot size={22} />
            <span className="text-[10px] font-bold uppercase tracking-wide">ИИ-чат</span>
          </button>
          <button onClick={() => setCartOpen(true)}
            className="flex-1 flex flex-col items-center justify-center py-3 gap-1 text-slate-400">
            <div className="relative">
              <ShoppingCart size={22} />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 rounded-full text-[9px] flex items-center justify-center font-bold text-white border border-white">
                  {totalItems}
                </span>
              )}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wide">Заявка</span>
          </button>
        </nav>
      </div>

      {/* ── Overlays ── */}
      {cartOpen && (
        <CartPanel cart={cart} onClose={() => setCartOpen(false)}
          onChangeQty={changeQty} onRemove={removeFromCart}
          onCheckout={() => { setCartOpen(false); setOrderOpen(true); }} />
      )}
      {orderOpen && (
        <OrderModal cart={cart} onClose={() => setOrderOpen(false)}
          onSuccess={() => setCart([])} />
      )}
      {sosOpen && <SosModal onClose={() => setSosOpen(false)} />}
    </div>
  );

}