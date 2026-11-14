import { handleOrder } from '../utils/whatsapp'

export default function ProductCard({ weight, name, description }) {
  return (
    <div
      data-reveal
      className="glass flex flex-col items-center rounded-3xl px-7 py-10 text-center transition duration-300 hover:-translate-y-1.5 hover:shadow-glow"
    >
      <span className="font-display text-sm font-bold tracking-wide text-gold">{weight}</span>
      <h3 className="mt-3 font-display text-2xl font-extrabold text-latte">{name}</h3>
      <p className="mt-3 font-body text-base leading-relaxed text-latte-dim">{description}</p>

      <button
        onClick={() => handleOrder(name)}
        className="mt-8 flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3 font-display text-sm font-bold text-espresso-deep transition hover:shadow-whatsapp active:scale-95"
      >
        اطلب عبر الواتساب 🛒
      </button>
    </div>
  )
}
