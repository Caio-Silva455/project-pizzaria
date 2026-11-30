import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Flame,
  Star,
  Clock,
  MapPin,
  Search,
  Plus,
  Minus,
  Trash2,
  X,
  Check,
  Sparkles,
  Pizza,
  Phone,
  ArrowRight,
  Tag,
  MessageCircle,
  Split,
} from 'lucide-react';

interface SizeOption {
  id: 'broto' | 'media' | 'grande' | 'familia';
  label: string;
  slices: string;
  multiplier: number;
}

interface CrustOption {
  id: string;
  name: string;
  price: number;
}

interface PizzaFlavor {
  id: number;
  name: string;
  category: 'salgadas' | 'especiais' | 'doces' | 'bebidas';
  basePrice: number;
  oldPrice?: number;
  description: string;
  image: string;
  badge?: string;
  isPizza: boolean;
}

interface CartItem {
  cartId: string;
  title: string;
  subtitle: string;
  unitPrice: number;
  quantity: number;
  image: string;
  notes: string;
}

interface Coupon {
  code: string;
  discount: number;
  type: 'percent' | 'fixed';
}

const SIZES: SizeOption[] = [
  { id: 'broto', label: 'Broto', slices: '4 fatias', multiplier: 0.75 },
  { id: 'media', label: 'Média', slices: '6 fatias', multiplier: 1.0 },
  { id: 'grande', label: 'Grande', slices: '8 fatias', multiplier: 1.25 },
  { id: 'familia', label: 'Família', slices: '12 fatias', multiplier: 1.5 },
];

const CRUSTS: CrustOption[] = [
  { id: 'tradicional', name: 'Borda Tradicional (Sem recheio)', price: 0 },
  { id: 'catupiry', name: 'Borda Requeijão Cremoso', price: 8.0 },
  { id: 'cheddar', name: 'Borda Cheddar Especial', price: 9.0 },
  { id: 'chocolate', name: 'Borda Chocolate ao Leite', price: 10.0 },
];

const MENU_ITEMS: PizzaFlavor[] = [
  {
    id: 1,
    name: 'Margherita Napoletana',
    category: 'salgadas',
    basePrice: 44.0,
    description:
      'Molho de tomate italiano pelati, muçarela fresca, rodelas de tomate, manjericão fresco e azeite extravirgem.',
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
    badge: 'Clássica',
    isPizza: true,
  },
  {
    id: 2,
    name: 'Pepperoni Defumado',
    category: 'salgadas',
    basePrice: 49.0,
    oldPrice: 54.0,
    description:
      'Abundante muçarela, fatias crocantes de pepperoni artesanal defumado, orégano e toque de mel picante.',
    image:
      'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80',
    badge: 'Mais Pedida',
    isPizza: true,
  },
  {
    id: 3,
    name: 'Quatro Queijos da Casa',
    category: 'salgadas',
    basePrice: 48.0,
    description:
      'Combinação cremosa de muçarela, gorgonzola importado, provolone defumado e parmesão capa preta.',
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    isPizza: true,
  },
  {
    id: 4,
    name: 'Burrata com Parma & Rúcula',
    category: 'especiais',
    basePrice: 58.0,
    description:
      'Burrata cremosa finalizada ao sair do forno, presunto de parma fatiado na hora, rúcula fresca e raspas de limão-siciliano.',
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
    badge: 'Chef',
    isPizza: true,
  },
  {
    id: 5,
    name: 'Cupim Desfiado na Brasa',
    category: 'especiais',
    basePrice: 55.0,
    description:
      'Cupim cozido lentamente por 12 horas, muçarela, cebola roxa crispy e requeijão cremoso.',
    image:
      'https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=800&q=80',
    badge: 'Assinatura',
    isPizza: true,
  },
  {
    id: 6,
    name: 'Chocolate Belga com Morangos',
    category: 'doces',
    basePrice: 46.0,
    description:
      'Ganache de chocolate meio amargo, morangos frescos selecionados e granulado de chocolate nobre.',
    image:
      'https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?auto=format&fit=crop&w=800&q=80',
    badge: 'Sobremesa',
    isPizza: true,
  },
  {
    id: 7,
    name: 'Refrigerante 1,5L Gelado',
    category: 'bebidas',
    basePrice: 13.0,
    description:
      'Coca-Cola Original, Coca-Cola Zero ou Guaraná Antarctica trincando.',
    image:
      'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=800&q=80',
    isPizza: false,
  },
];

const CATEGORIES = [
  { id: 'todos', label: 'Tudo', icon: '🍕' },
  { id: 'salgadas', label: 'Tradicionais', icon: '🧀' },
  { id: 'especiais', label: 'Especiais do Chef', icon: '🔥' },
  { id: 'doces', label: 'Doces', icon: '🍓' },
  { id: 'bebidas', label: 'Bebidas', icon: '🥤' },
];

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal de montagem de pizza (com suporte a Meio a Meio)
  const [activePizza, setActivePizza] = useState<PizzaFlavor | null>(null);
  const [isHalfAndHalf, setIsHalfAndHalf] = useState<boolean>(false);
  const [secondHalfId, setSecondHalfId] = useState<number>(2);
  const [selectedSize, setSelectedSize] = useState<SizeOption>(SIZES[2]); // Grande por padrão
  const [selectedCrust, setSelectedCrust] = useState<CrustOption>(CRUSTS[0]);
  const [pizzaNotes, setPizzaNotes] = useState<string>('');

  // Carrinho e cupons
  const [couponInput, setCouponInput] = useState<string>('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<'delivery' | 'pickup'>('delivery');
  const [customerAddress, setCustomerAddress] = useState<string>('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const formatCurrency = (value: number) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const allPizzas = MENU_ITEMS.filter((i) => i.isPizza);
  const secondHalfPizza =
    allPizzas.find((p) => p.id === secondHalfId) || allPizzas[0];

  const calculatePizzaPrice = () => {
    if (!activePizza) return 0;
    const baseReference = isHalfAndHalf
      ? Math.max(activePizza.basePrice, secondHalfPizza.basePrice)
      : activePizza.basePrice;
    return baseReference * selectedSize.multiplier + selectedCrust.price;
  };

  const openPizzaBuilder = (pizza: PizzaFlavor) => {
    setActivePizza(pizza);
    setIsHalfAndHalf(false);
    const alternative = allPizzas.find((p) => p.id !== pizza.id) || allPizzas[0];
    setSecondHalfId(alternative.id);
    setSelectedSize(SIZES[2]);
    setSelectedCrust(CRUSTS[0]);
    setPizzaNotes('');
  };

  const handleAddItemFromCard = (e: React.MouseEvent, item: PizzaFlavor) => {
    e.stopPropagation();
    if (item.isPizza) {
      openPizzaBuilder(item);
      return;
    }

    setCart((prev) => {
      const idx = prev.findIndex((c) => c.title === item.name && !c.notes);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx].quantity += 1;
        return copy;
      }
      return [
        ...prev,
        {
          cartId: `${item.id}-${Date.now()}`,
          title: item.name,
          subtitle: 'Bebida gelada',
          unitPrice: item.basePrice,
          quantity: 1,
          image: item.image,
          notes: '',
        },
      ];
    });
    showToast(`${item.name} adicionada à sacola!`);
  };

  const confirmPizzaToCart = () => {
    if (!activePizza) return;
    const finalPrice = calculatePizzaPrice();
    const title = isHalfAndHalf
      ? `Meia ${activePizza.name} / Meia ${secondHalfPizza.name}`
      : `Pizza ${activePizza.name}`;
    const subtitle = `${selectedSize.label} (${selectedSize.slices}) • ${selectedCrust.name}`;

    setCart((prev) => [
      ...prev,
      {
        cartId: `pizza-${Date.now()}`,
        title,
        subtitle,
        unitPrice: finalPrice,
        quantity: 1,
        image: activePizza.image,
        notes: pizzaNotes.trim(),
      },
    ]);

    showToast(`${title} adicionada ao pedido!`);
    setActivePizza(null);
  };

  const updateQty = (cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartId === cartId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (cartId: string) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code === 'FORNO10') {
      setAppliedCoupon({ code: 'FORNO10', discount: 0.1, type: 'percent' });
      showToast('Cupom FORNO10 aplicado: 10% de desconto!');
    } else if (code === 'PIZZA15') {
      setAppliedCoupon({ code: 'PIZZA15', discount: 15, type: 'fixed' });
      showToast('Cupom PIZZA15 aplicado: R$ 15,00 OFF!');
    } else {
      showToast('Cupom não encontrado. Experimente FORNO10 ou PIZZA15.');
    }
  };

  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchCat =
      selectedCategory === 'todos' || item.category === selectedCategory;
    const matchQuery =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  });

  const subtotal = cart.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
  const deliveryFee = deliveryMode === 'delivery' && subtotal > 0 ? 8.0 : 0;
  const discount = appliedCoupon
    ? appliedCoupon.type === 'percent'
      ? subtotal * appliedCoupon.discount
      : Math.min(subtotal, appliedCoupon.discount)
    : 0;
  const total = Math.max(0, subtotal - discount + deliveryFee);
  const totalCount = cart.reduce((acc, i) => acc + i.quantity, 0);

  const sendOrderWhatsApp = () => {
    if (cart.length === 0) return;
    const lines = [
      '*NOVO PEDIDO - FORNO & BRASA PIZZARIA* 🍕',
      '',
      ...cart.map(
        (i) =>
          `• *${i.quantity}x ${i.title}* (${formatCurrency(i.unitPrice * i.quantity)})\n  _${i.subtitle}_${i.notes ? `\n  Obs: ${i.notes}` : ''}`
      ),
      '',
      `Subtotal: ${formatCurrency(subtotal)}`,
      discount > 0 ? `Desconto (${appliedCoupon?.code}): -${formatCurrency(discount)}` : null,
      `Modalidade: ${
        deliveryMode === 'delivery'
          ? `Entrega (${formatCurrency(deliveryFee)})`
          : 'Retirada no Balcão'
      }`,
      deliveryMode === 'delivery' && customerAddress
        ? `Endereço: ${customerAddress}`
        : null,
      `*TOTAL A PAGAR: ${formatCurrency(total)}*`,
    ].filter(Boolean);

    window.open(
      `https://wa.me/5527999999999?text=${encodeURIComponent(lines.join('\n'))}`,
      '_blank'
    );
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans selection:bg-amber-500 selection:text-stone-950">
      <style>{`
        @keyframes pizzaFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(2deg); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-pizza-float {
          animation: pizzaFloat 5.5s ease-in-out infinite;
        }
        .animate-slide-up {
          animation: slideUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 bg-stone-900 border border-amber-500/50 text-white px-5 py-3 rounded-full shadow-2xl animate-slide-up">
          <span className="w-6 h-6 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center">
            <Check className="w-4 h-4 stroke-[3]" />
          </span>
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Navbar */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-stone-950/90 backdrop-blur-md border-b border-stone-800/80 py-3 shadow-lg'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <a href="#" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-amber-500 flex items-center justify-center shadow-lg shadow-red-600/25 group-hover:scale-105 transition-transform">
              <Pizza className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="font-black text-xl tracking-tight text-white block leading-none">
                FORNO <span className="text-amber-400">&</span> BRASA
              </span>
              <span className="text-[11px] uppercase tracking-widest text-stone-400 font-semibold">
                Pizzaria Artesanal
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-300">
            <a href="#cardapio" className="hover:text-amber-400 transition-colors">
              Cardápio
            </a>
            <a href="#processo" className="hover:text-amber-400 transition-colors">
              Fermentação 48h
            </a>
            <a href="#contato" className="hover:text-amber-400 transition-colors">
              Contato
            </a>
          </nav>

          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex items-center gap-2.5 bg-amber-500 hover:bg-amber-400 active:scale-95 text-stone-950 font-bold px-4 py-2.5 rounded-full transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" />
            <span className="hidden sm:inline text-sm">Pedido</span>
            {totalCount > 0 && (
              <span className="min-w-[22px] h-[22px] px-1.5 text-xs font-black bg-stone-950 text-amber-400 rounded-full flex items-center justify-center">
                {totalCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-28 overflow-hidden">
        <div className="absolute top-24 left-1/4 w-96 h-96 bg-red-600/15 rounded-full blur-[135px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-amber-500/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 animate-slide-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Use <span className="underline">FORNO10</span> e ganhe 10% OFF no seu pedido
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.05]">
                Massa leve, borda{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-red-500">
                  crocante
                </span>{' '}
                e forno a 420°C.
              </h1>

              <p className="text-stone-400 text-lg sm:text-xl max-w-2xl leading-relaxed">
                Fermentação natural de 48 horas para digestão leve, molho de tomate
                italiano encorpado e opções meio a meio montadas do seu jeito.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#cardapio"
                  className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold px-7 py-4 rounded-2xl transition-all hover:-translate-y-0.5 shadow-xl shadow-amber-500/20"
                >
                  Montar Minha Pizza
                  <ArrowRight className="w-5 h-5" />
                </a>
                <button
                  onClick={() => openPizzaBuilder(MENU_ITEMS[0])}
                  className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-white font-semibold px-6 py-4 rounded-2xl transition-all cursor-pointer"
                >
                  <Split className="w-4 h-4 text-amber-400" />
                  Fazer Meio a Meio
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-stone-800/80 max-w-lg">
                <div>
                  <div className="flex items-center gap-1 text-amber-400 font-black text-xl">
                    <Star className="w-5 h-5 fill-amber-400" /> 4.9
                  </div>
                  <p className="text-xs text-stone-400 mt-0.5">+3.100 clientes</p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-white font-black text-xl">
                    <Clock className="w-5 h-5 text-amber-400" /> 40 min
                  </div>
                  <p className="text-xs text-stone-400 mt-0.5">Entrega quente</p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-white font-black text-xl">
                    <Flame className="w-5 h-5 text-red-500" /> 48h
                  </div>
                  <p className="text-xs text-stone-400 mt-0.5">Fermentação lenta</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-md animate-pizza-float">
                <div className="absolute inset-0 bg-gradient-to-tr from-red-600/25 to-amber-400/20 rounded-full blur-2xl" />
                <img
                  src="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85"
                  alt="Pizza Margherita Artesanal"
                  className="relative z-10 w-full h-[360px] sm:h-[420px] object-cover rounded-[2.5rem] border-2 border-stone-800 shadow-2xl"
                />
                <div className="absolute -bottom-5 -left-4 z-20 bg-stone-900/95 backdrop-blur-md border border-stone-800 p-4 rounded-2xl shadow-xl flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 font-black text-sm">
                    2x1
                  </div>
                  <div>
                    <p className="text-xs text-stone-400 font-medium">Dois Sabores</p>
                    <p className="text-sm font-bold text-white">Meia a Meio Liberado</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cardápio */}
      <section id="cardapio" className="py-16 bg-stone-900/40 border-y border-stone-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-amber-400 font-bold text-xs uppercase tracking-widest">
                Cardápio Digital
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white mt-1">
                Escolha seus Sabores
              </h2>
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar sabor ou bebida..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-stone-900 border border-stone-800 focus:border-amber-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-stone-500 outline-none"
              />
            </div>
          </div>

          {/* Categorias */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-4 mb-8">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-stone-950 shadow-lg shadow-amber-500/20'
                      : 'bg-stone-900 text-stone-300 hover:bg-stone-800 border border-stone-800'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => (item.isPizza ? openPizzaBuilder(item) : undefined)}
                className={`group bg-stone-900/90 border border-stone-800 hover:border-amber-500/50 rounded-3xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1.5 ${
                  item.isPizza ? 'cursor-pointer' : ''
                }`}
              >
                <div className="relative h-52 overflow-hidden bg-stone-800">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent" />
                  {item.badge && (
                    <span className="absolute top-3.5 left-3.5 bg-amber-500 text-stone-950 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full">
                      {item.badge}
                    </span>
                  )}
                  {item.isPizza && (
                    <span className="absolute bottom-3 left-3.5 text-[11px] font-semibold bg-stone-950/80 text-stone-200 px-2.5 py-1 rounded-lg border border-stone-700/70">
                      Tamanho, Borda & Meio a Meio
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-extrabold text-white group-hover:text-amber-400 transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-stone-400 text-sm mt-2 line-clamp-3 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-5 mt-5 border-t border-stone-800/80">
                    <div>
                      <span className="text-[11px] text-stone-400 block">
                        {item.isPizza ? 'Média a partir de' : 'Preço unitário'}
                      </span>
                      {item.oldPrice && (
                        <span className="text-xs text-stone-500 line-through mr-1.5">
                          {formatCurrency(item.oldPrice)}
                        </span>
                      )}
                      <span className="text-xl font-black text-white">
                        {formatCurrency(item.basePrice)}
                      </span>
                    </div>

                    <button
                      onClick={(e) => handleAddItemFromCard(e, item)}
                      className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 active:scale-95 text-stone-950 font-bold text-sm px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      {item.isPizza ? 'Montar' : 'Adicionar'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Processo */}
      <section id="processo" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8">
          <div className="bg-stone-900/60 border border-stone-800 p-7 rounded-3xl">
            <Flame className="w-7 h-7 text-red-500 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Massa de 48 Horas</h3>
            <p className="text-stone-400 text-sm leading-relaxed">
              Farinha de alta qualidade e fermentação lenta resultam em alveolação
              perfeita, borda leve e sabor marcante.
            </p>
          </div>
          <div className="bg-stone-900/60 border border-stone-800 p-7 rounded-3xl">
            <Split className="w-7 h-7 text-amber-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Meia a Meio Sem Complicação</h3>
            <p className="text-stone-400 text-sm leading-relaxed">
              Combine dois sabores na mesma pizza com transparência total no preço e
              envio direto para a cozinha.
            </p>
          </div>
          <div className="bg-stone-900/60 border border-stone-800 p-7 rounded-3xl">
            <Clock className="w-7 h-7 text-emerald-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Direto do Forno</h3>
            <p className="text-stone-400 text-sm leading-relaxed">
              Assada no ponto exato e embalada em caixa térmica reforçada para chegar
              quente até você.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contato" className="bg-stone-900/80 border-t border-stone-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5">
              <Pizza className="w-6 h-6 text-amber-400" />
              <span className="font-black text-xl text-white">FORNO & BRASA</span>
            </div>
            <p className="text-stone-400 text-sm mt-2 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" />
              Rua Quinze de Novembro, 820 - Praia da Costa, Vila Velha - ES
            </p>
            <p className="text-stone-400 text-sm mt-1 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              Terça a Domingo • 18h00 às 23h30
            </p>
          </div>

          <a
            href="tel:+5527999999999"
            className="inline-flex items-center gap-2 bg-stone-800 hover:bg-amber-500 hover:text-stone-950 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors"
          >
            <Phone className="w-4 h-4" />
            (27) 99999-9999
          </a>
        </div>
      </footer>

      {/* Modal de Montagem de Pizza */}
      {activePizza && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-slide-up">
          <div className="bg-stone-900 border border-stone-800 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
            <div className="relative h-44 shrink-0">
              <img
                src={activePizza.image}
                alt={activePizza.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/30 to-transparent" />
              <button
                onClick={() => setActivePizza(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-stone-950/80 text-white hover:bg-amber-500 hover:text-stone-950 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3 left-6 right-6">
                <h3 className="text-xl font-black text-white">
                  {isHalfAndHalf
                    ? `Meia ${activePizza.name} / Meia ${secondHalfPizza.name}`
                    : activePizza.name}
                </h3>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {/* Tamanho */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2.5">
                  1. Tamanho da Pizza
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SIZES.map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                        selectedSize.id === sz.id
                          ? 'bg-amber-500/15 border-amber-500 text-amber-400'
                          : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
                      }`}
                    >
                      <span className="text-xs font-black block">{sz.label}</span>
                      <span className="text-[11px] text-stone-400">{sz.slices}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Meio a Meio */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    2. Dividir em Dois Sabores?
                  </h4>
                  <button
                    type="button"
                    onClick={() => setIsHalfAndHalf((prev) => !prev)}
                    className={`text-xs font-bold px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                      isHalfAndHalf
                        ? 'bg-amber-500 text-stone-950 border-amber-500'
                        : 'bg-stone-950 text-stone-300 border-stone-700'
                    }`}
                  >
                    {isHalfAndHalf ? 'Meia a Meio Ativado' : 'Ativar Meio a Meio'}
                  </button>
                </div>

                {isHalfAndHalf && (
                  <select
                    value={secondHalfId}
                    onChange={(e) => setSecondHalfId(Number(e.target.value))}
                    className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-sm text-white outline-none"
                  >
                    {allPizzas.map((p) => (
                      <option key={p.id} value={p.id}>
                        2ª Metade: {p.name} (base {formatCurrency(p.basePrice)})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Borda */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2.5">
                  3. Borda Recheada
                </h4>
                <div className="space-y-2">
                  {CRUSTS.map((crust) => (
                    <button
                      key={crust.id}
                      type="button"
                      onClick={() => setSelectedCrust(crust)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedCrust.id === crust.id
                          ? 'bg-amber-500/15 border-amber-500 text-white'
                          : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
                      }`}
                    >
                      <span className="text-sm font-medium">{crust.name}</span>
                      <span className="text-xs font-bold text-amber-400">
                        {crust.price === 0 ? 'Incluso' : `+ ${formatCurrency(crust.price)}`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Observações */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
                  4. Observações para o Forneiro
                </h4>
                <textarea
                  rows={2}
                  value={pizzaNotes}
                  onChange={(e) => setPizzaNotes(e.target.value)}
                  placeholder="Ex: Borda bem tostada, sachês de azeite e pimenta..."
                  className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl p-3 text-sm text-white placeholder-stone-500 outline-none resize-none"
                />
              </div>
            </div>

            <div className="p-5 bg-stone-950 border-t border-stone-800 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs text-stone-400 block">Total da Pizza</span>
                <span className="text-xl font-black text-white">
                  {formatCurrency(calculatePizzaPrice())}
                </span>
              </div>
              <button
                onClick={confirmPizzaToCart}
                className="flex-1 bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold py-3.5 px-6 rounded-xl transition-all cursor-pointer"
              >
                Adicionar ao Pedido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Carrinho Lateral */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-stone-950 border-l border-stone-800 h-full flex flex-col justify-between shadow-2xl">
            <div className="p-5 border-b border-stone-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-black text-white">Seu Pedido</h3>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="w-9 h-9 rounded-full bg-stone-900 hover:bg-stone-800 flex items-center justify-center text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {cart.length === 0 ? (
                <div className="text-center py-16">
                  <Pizza className="w-12 h-12 text-stone-700 mx-auto mb-3" />
                  <p className="font-bold text-white">Nenhuma pizza na sacola ainda</p>
                  <p className="text-sm text-stone-400 mt-1">
                    Monte sua pizza e finalize pelo WhatsApp.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-stone-900 rounded-xl border border-stone-800">
                    <button
                      type="button"
                      onClick={() => setDeliveryMode('delivery')}
                      className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        deliveryMode === 'delivery'
                          ? 'bg-amber-500 text-stone-950'
                          : 'text-stone-400 hover:text-white'
                      }`}
                    >
                      Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryMode('pickup')}
                      className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        deliveryMode === 'pickup'
                          ? 'bg-amber-500 text-stone-950'
                          : 'text-stone-400 hover:text-white'
                      }`}
                    >
                      Retirar no Balcão
                    </button>
                  </div>

                  {deliveryMode === 'delivery' && (
                    <input
                      type="text"
                      placeholder="Endereço completo (rua, número, bairro)..."
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="w-full bg-stone-900 border border-stone-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-stone-500 outline-none"
                    />
                  )}

                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div
                        key={item.cartId}
                        className="bg-stone-900 border border-stone-800 p-3.5 rounded-2xl flex gap-3.5"
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-bold text-white">
                              {item.title}
                            </h4>
                            <button
                              onClick={() => removeItem(item.cartId)}
                              className="text-stone-500 hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-[11px] text-amber-400/90 mt-0.5">
                            {item.subtitle}
                          </p>
                          {item.notes && (
                            <p className="text-[11px] text-stone-400 italic mt-0.5">
                              "{item.notes}"
                            </p>
                          )}

                          <div className="flex items-center justify-between mt-3">
                            <span className="text-sm font-extrabold text-white">
                              {formatCurrency(item.unitPrice * item.quantity)}
                            </span>

                            <div className="flex items-center gap-2 bg-stone-950 border border-stone-800 rounded-lg px-2 py-1">
                              <button
                                onClick={() => updateQty(item.cartId, -1)}
                                className="text-stone-400 hover:text-white cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-bold w-4 text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQty(item.cartId, 1)}
                                className="text-stone-400 hover:text-white cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Cupom */}
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Cupom (FORNO10 ou PIZZA15)"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="w-full bg-stone-900 border border-stone-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white uppercase outline-none focus:border-amber-500"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={applyCoupon}
                      className="bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold px-4 rounded-xl cursor-pointer"
                    >
                      Aplicar
                    </button>
                  </div>
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 bg-stone-900 border-t border-stone-800 space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-stone-400">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-400 font-medium">
                      <span>Desconto ({appliedCoupon?.code})</span>
                      <span>-{formatCurrency(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-stone-400">
                    <span>Entrega</span>
                    <span>
                      {deliveryFee === 0 ? 'Grátis' : formatCurrency(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-black text-white pt-2 border-t border-stone-800">
                    <span>Total</span>
                    <span className="text-amber-400">{formatCurrency(total)}</span>
                  </div>
                </div>

                <button
                  onClick={sendOrderWhatsApp}
                  className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black py-3.5 rounded-xl transition-all cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5 fill-stone-950" />
                  Enviar Pedido no WhatsApp
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}