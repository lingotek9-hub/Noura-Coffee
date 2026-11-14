import ProductCard from './ProductCard'

const products = [
  {
    weight: '200 جرام',
    name: 'عبوة 200 جرام',
    description: 'العبوة الفاخرة للاستمتاع اليومي',
  },
  {
    weight: '100 جرام',
    name: 'عبوة 100 جرام',
    description: 'الحجم المثالي للدوام',
  },
  {
    weight: '50 جرام',
    name: 'عبوة 50 جرام',
    description: 'للتجربة والضيافة',
  },
]

export default function Store() {
  return (
    <section id="store" className="relative px-6 py-28">
      <div className="mx-auto max-w-5xl text-center">
        <h2 data-reveal className="font-display text-3xl font-extrabold text-latte sm:text-5xl">
          اطلب نورة كوفي
        </h2>
        <p data-reveal className="mx-auto mt-4 max-w-md font-body text-lg text-latte-dim">
          اختر العبوة المناسبة لك، وأكمل طلبك مباشرة عبر الواتساب.
        </p>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.name} {...p} />
          ))}
        </div>
      </div>
    </section>
  )
}
