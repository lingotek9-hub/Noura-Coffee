export default function Experience() {
  return (
    <section id="experience" className="relative flex min-h-screen flex-col justify-center px-6 py-24">
      <div className="pattern-divider mb-16" />

      <div className="mx-auto grid w-full max-w-5xl gap-12 md:grid-cols-2 md:items-center">
        <div data-reveal className="glass mx-auto w-full max-w-sm rounded-3xl p-3">
          <img
            src="/bag-photo.jpg"
            alt="عبوة نورة كوفي بجانب أدوات القهوة السودانية التقليدية"
            className="aspect-square w-full rounded-2xl object-cover"
          />
        </div>

        <div className="text-center md:text-start">
          <h2
            data-reveal
            className="font-display text-3xl font-extrabold leading-tight text-latte sm:text-5xl"
          >
            من أجود حبات البن.. إلى كوبك
          </h2>
          <p data-reveal className="mt-5 max-w-md font-body text-lg leading-loose text-latte-dim sm:mx-0 mx-auto">
            نحمص قهوتنا بعناية فائقة لنستخلص أعمق الإيحاءات، لتجربة تأسر الحواس.
          </p>
        </div>
      </div>

      <div className="pattern-divider mt-16" />
    </section>
  )
}
