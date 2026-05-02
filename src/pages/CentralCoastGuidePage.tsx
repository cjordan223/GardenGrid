import { Link } from 'react-router-dom'

type Stat = {
  label: string
  value: string
  detail: string
}

type Source = {
  label: string
  url: string
}

function GuideSection({
  id,
  title,
  intro,
  children,
}: {
  id: string
  title: string
  intro?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-6 rounded-[1.75rem] border border-soil-200 bg-white p-6 shadow-sm shadow-soil-900/5 sm:p-8">
      <div className="max-w-3xl">
        <h2 className="font-display text-2xl font-semibold text-leaf-800">{title}</h2>
        {intro ? <p className="mt-2 text-sm leading-7 text-soil-600">{intro}</p> : null}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function DataTable({
  columns,
  rows,
}: {
  columns: string[]
  rows: string[][]
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-soil-200">
      <table className="min-w-full border-collapse bg-white text-left text-sm">
        <thead className="bg-soil-50 text-soil-600">
          <tr>
            {columns.map((column) => (
              <th key={column} className="border-b border-soil-200 px-4 py-3 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join('|')} className="align-top">
              {row.map((cell) => (
                <td key={cell} className="border-t border-soil-100 px-4 py-3 text-soil-700">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const siteStats: Stat[] = [
  {
    label: 'Exact context',
    value: 'Halcyon Road corridor',
    detail: 'Approx. one mile from the historic Village in the Arroyo Grande Creek alluvial basin.',
  },
  {
    label: 'Thermal profile',
    value: 'Sunset 21 + Zone 16 influence',
    detail: 'A maritime Valley-floor hybrid with cooler nights and lingering morning humidity.',
  },
  {
    label: 'USDA range',
    value: '9b to 10a',
    detail: 'Broad perennial flexibility, but the site still behaves like a cool and moisture-heavy pocket.',
  },
  {
    label: 'Marine layer',
    value: 'Frequent May to July',
    detail: 'Morning fog often holds until roughly 10:00 to 11:00 AM and slows warming.',
  },
  {
    label: 'Rain pattern',
    value: '~18 in annually',
    detail: 'Most precipitation lands October through April. By mid-May the site is already in dry-season mode.',
  },
  {
    label: 'Primary soils',
    value: 'Elder loam and Mocho loam',
    detail: 'Fertile alluvial loams with better water-holding capacity than the Mesa’s sandy soils.',
  },
]

const rainfallRows = [
  ['May', '0.3 to 0.49', '72', '49'],
  ['June', '0.0 to 0.1', '76', '52'],
  ['July', '0.0 to 0.1', '78', '54'],
  ['August', '0.0 to 0.01', '80', '55'],
]

const spacingRows = [
  ['Extra small', '16 per square', 'Carrots, radishes, green onions'],
  ['Small', '9 per square', 'Beets, bush beans, scallions'],
  ['Medium', '4 per square', 'Lettuce, Swiss chard, bush beans, basil'],
  ['Large', '1 per square', 'Peppers, trellised tomatoes, broccoli, kale'],
]

const sources: Source[] = [
  {
    label: 'NRCS Elder soil series',
    url: 'https://soilseries.sc.egov.usda.gov/OSD_Docs/E/ELDER.html',
  },
  {
    label: 'NRCS Oceano soil series',
    url: 'https://soilseries.sc.egov.usda.gov/OSD_Docs/O/OCEANO.html',
  },
  {
    label: 'Visit Arroyo Grande climate overview',
    url: 'https://visitarroyogrande.org/coastal-charm/',
  },
]

export function CentralCoastGuidePage() {
  return (
    <div className="min-h-full bg-soil-50">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-soil-200 bg-linear-to-br from-white via-soil-50 to-leaf-50 p-6 shadow-sm shadow-soil-900/5 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex rounded-full border border-leaf-200 bg-white/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-leaf-700">
                Site Reference
              </div>
              <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-leaf-900 sm:text-5xl">
                Halcyon Road Growing Guide
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-soil-600 sm:text-base">
                A location-specific reference for the Halcyon corridor near Arroyo Grande Village, focused on cold-sink behavior,
                marine influence, alluvial loam soils, and practical square foot gardening choices for this exact site.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/app/settings"
                className="rounded-xl border border-soil-300 bg-white px-4 py-2.5 text-sm font-medium text-soil-700 transition-colors hover:bg-soil-50"
              >
                Back to settings
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {siteStats.map((stat) => (
              <article key={stat.label} className="rounded-2xl border border-soil-200 bg-white/90 p-5">
                <div className="text-[11px] uppercase tracking-[0.16em] text-soil-400">{stat.label}</div>
                <div className="mt-2 font-display text-2xl font-semibold text-leaf-800">{stat.value}</div>
                <p className="mt-2 text-sm leading-6 text-soil-600">{stat.detail}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="h-fit rounded-[1.5rem] border border-soil-200 bg-white p-5 shadow-sm shadow-soil-900/5">
            <div className="text-[11px] uppercase tracking-[0.16em] text-soil-400">On this page</div>
            <nav className="mt-4 flex flex-col gap-2 text-sm">
              {[
                ['site-profile', 'Site profile'],
                ['climate-hydrology', 'Climate and hydrology'],
                ['soil-profile', 'Soil profile'],
                ['pests-disease', 'Pests and disease'],
                ['square-foot-reference', 'Square foot reference'],
                ['sustenance-priorities', 'Sustenance priorities'],
                ['crop-matrix', 'May 14 crop matrix'],
                ['sources', 'Sources'],
              ].map(([id, label]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="rounded-lg px-3 py-2 text-soil-600 transition-colors hover:bg-soil-50 hover:text-soil-800"
                >
                  {label}
                </a>
              ))}
            </nav>
          </aside>

          <div className="space-y-6">
            <GuideSection
              id="site-profile"
              title="Site Profile"
              intro="This guide is no longer a broad Arroyo Grande overview. It is keyed to a site near Halcyon Road, roughly one mile from the Village, inside the Arroyo Grande Creek basin."
            >
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  {
                    title: 'Cold sink behavior',
                    body: 'The Halcyon corridor sits in a lower valley-floor position where colder air settles at night. Frost risk is mostly a late-winter issue, but even in May the cooler nights can slow peppers and other heat-demanding crops.',
                  },
                  {
                    title: 'Marine moderation',
                    body: 'The site is close enough to the coast to be strongly shaped by morning fog and cool air, especially during late spring and early summer.',
                  },
                  {
                    title: 'Mid-May planting context',
                    body: 'A May 14 planting date is beyond average last frost, but the site is still transitioning out of cool-season behavior and into a fog-heavy summer pattern.',
                  },
                  {
                    title: 'Best-use framing',
                    body: 'The location favors reliable, practical crops that can tolerate cool nights, moisture-heavy mornings, and long mild seasons rather than pure inland heat lovers.',
                  },
                ].map((item) => (
                  <article key={item.title} className="rounded-2xl border border-leaf-100 bg-leaf-50/60 p-5">
                    <h3 className="font-medium text-leaf-900">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-soil-600">{item.body}</p>
                  </article>
                ))}
              </div>
            </GuideSection>

            <GuideSection
              id="climate-hydrology"
              title="Climate and Hydrology"
              intro="Halcyon behaves like a cool, humid pocket within a long-season Mediterranean climate. Rainfall is winter-loaded, but moisture pressure persists into summer because of fog."
            >
              <div className="grid gap-4 lg:grid-cols-2">
                <article className="rounded-2xl border border-soil-200 bg-white p-5">
                  <h3 className="font-medium text-soil-800">Key climate notes</h3>
                  <ul className="mt-4 space-y-2 text-sm leading-6 text-soil-700">
                    {[
                      'Average last frost is typically around February 15 for this area, so May 14 is post-frost but still cool at night.',
                      'Nighttime lows in May remain cool enough to initially stunt heat-loving crops even after frost season has ended.',
                      'Morning fog is common from May through July and limits the heat units available for ripening fruit.',
                      'The marine layer acts as natural air conditioning but extends leaf wetness and fungal risk.',
                      'Natural precipitation is effectively near-zero from June through September, so irrigation becomes mandatory despite the cool feel of the site.',
                    ].map((item) => (
                      <li key={item} className="rounded-xl bg-soil-50 px-3 py-2">
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>

                <article className="rounded-2xl border border-soil-200 bg-white p-5">
                  <h3 className="mb-3 font-medium text-soil-800">Dry-season snapshot</h3>
                  <DataTable
                    columns={['Month', 'Avg rainfall (in)', 'Avg high (F)', 'Avg low (F)']}
                    rows={rainfallRows}
                  />
                </article>
              </div>
            </GuideSection>

            <GuideSection
              id="soil-profile"
              title="Soil Profile"
              intro="This corridor differs sharply from the sandy Mesa. The dominant reference soils here are fertile alluvial loams with stronger moisture retention and less nutrient loss."
            >
              <div className="grid gap-4 lg:grid-cols-2">
                <article className="rounded-2xl border border-soil-200 bg-white p-5">
                  <h3 className="font-medium text-soil-800">Elder loam and Mocho loam</h3>
                  <ul className="mt-4 space-y-2 text-sm leading-6 text-soil-700">
                    {[
                      'Elder loam is very deep, well-drained, and formed in alluvium from mixed rock sources.',
                      'Mocho loam is also well-drained and productive, with neutral to slightly alkaline tendencies that matter for crop choice.',
                      'Both soils hold water better than sandy coastal ground and support intensive vegetable production well.',
                    ].map((item) => (
                      <li key={item} className="rounded-xl bg-soil-50 px-3 py-2">
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>

                <article className="rounded-2xl border border-terra-200 bg-terra-50 p-5">
                  <h3 className="font-medium text-terra-800">Practical implications</h3>
                  <ul className="mt-4 space-y-2 text-sm leading-6 text-soil-700">
                    {[
                      'Favor a deep-soak watering pattern every 3 to 5 days rather than daily light watering.',
                      'Use the loam’s water retention to drive deeper root growth and reduce coastal salt accumulation.',
                      'For acid-loving crops such as blueberries or strawberries, plan on localized soil acidification instead of treating the whole bed as acidic.',
                      'The bed should not be considered viable unless 1/2-inch hardware cloth is installed at the base.',
                    ].map((item) => (
                      <li key={item} className="rounded-xl bg-white px-3 py-2">
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              </div>
            </GuideSection>

            <GuideSection
              id="pests-disease"
              title="Pests and Disease"
              intro="This site’s main pressure points are not abstract Central Coast risks. They are very specifically tied to damp mornings, fertile valley soils, and vertebrate pressure."
            >
              <div className="grid gap-4 lg:grid-cols-3">
                {[
                  {
                    title: 'Gophers',
                    body: 'A constant threat in loose alluvial soils. Raised beds need 1/2-inch hardware cloth at the base or the garden is structurally vulnerable from the start.',
                  },
                  {
                    title: 'Powdery mildew',
                    body: 'A major concern for peas, squash, and tomatoes during June Gloom. Fog-tolerant and mildew-resistant cultivars are favored here.',
                  },
                  {
                    title: 'Snails and slugs',
                    body: 'The humid valley environment supports persistent slug and snail pressure, especially on lettuce and tender herb seedlings.',
                  },
                ].map((item) => (
                  <article key={item.title} className="rounded-2xl border border-soil-200 bg-white p-5">
                    <h3 className="font-medium text-soil-800">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-soil-600">{item.body}</p>
                  </article>
                ))}
              </div>
            </GuideSection>

            <GuideSection
              id="square-foot-reference"
              title="Square Foot Reference"
              intro="The source document defines a practical four-tier spacing model for a 32-square layout at this site."
            >
              <div className="space-y-6">
                <div>
                  <h3 className="mb-3 font-medium text-soil-800">Spacing categories</h3>
                  <DataTable
                    columns={['Category', 'Density', 'Examples']}
                    rows={spacingRows}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {[
                    {
                      title: 'Light amount of tomatoes',
                      body: "The revised document means a small tomato count, not lighter varieties in general. Use only two trellised cherry tomato plants for yield without overcommitting bed space.",
                    },
                    {
                      title: 'Heat-sensitive placement',
                      body: 'Peppers are suitable here, but cool nights mean they should be treated as slower starters than they would be farther inland.',
                    },
                    {
                      title: 'Perennial herb strength',
                      body: 'Parsley, oregano, and thyme align well with the mild maritime pattern and support year-round or long-run productivity.',
                    },
                    {
                      title: 'Companion logic',
                      body: 'Basil belongs adjacent to tomatoes, onions work well near future carrots, and trellised crops should stay on the north side to avoid shading lower growers.',
                    },
                  ].map((item) => (
                    <article key={item.title} className="rounded-2xl border border-soil-200 bg-white p-5">
                      <h3 className="font-medium text-soil-800">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-soil-600">{item.body}</p>
                    </article>
                  ))}
                </div>
              </div>
            </GuideSection>

            <GuideSection
              id="sustenance-priorities"
              title="Sustenance Priorities"
              intro="The updated document is not just about what can grow here. It is organized around practical food value: calories, protein, repeat harvests, and nutrient density for a garden meant to feed you."
            >
              <div className="grid gap-4 xl:grid-cols-2">
                <article className="rounded-2xl border border-soil-200 bg-white p-5">
                  <h3 className="font-medium text-soil-800">CDC powerhouse block</h3>
                  <ul className="mt-4 space-y-2 text-sm leading-6 text-soil-700">
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Swiss chard: CDC nutrient density score `89.27`. Treated here as a top-tier year-round producer.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Beet greens: CDC score `87.08`. The document explicitly recommends using both greens and roots for better total food value.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Lacinato kale: CDC score `49.07`. Less dense than chard and beet greens, but rugged and highly reliable in the Halcyon pattern.</li>
                  </ul>
                </article>

                <article className="rounded-2xl border border-soil-200 bg-white p-5">
                  <h3 className="font-medium text-soil-800">Practical food-value categories</h3>
                  <ul className="mt-4 space-y-2 text-sm leading-6 text-soil-700">
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Potatoes carry the calorie side of the garden and make the root block more sustaining than a greens-only layout.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Bush beans are the practical protein crop in this version of the plan and also support the soil by fixing nitrogen.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Scallions and green garlic add repeat-use kitchen value even when they are not the highest-calorie crops.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Herbs such as basil, oregano, parsley, and thyme improve flavor density and everyday usefulness rather than just acting as garnish.</li>
                  </ul>
                </article>
              </div>
            </GuideSection>

            <GuideSection
              id="crop-matrix"
              title="May 14 Crop Matrix"
              intro="These recommendations come directly from the updated location-specific document and assume a 32-square implementation planted in mid-May."
            >
              <div className="grid gap-4 xl:grid-cols-2">
                <article className="rounded-2xl border border-soil-200 bg-white p-5">
                  <h3 className="font-display text-xl font-semibold text-leaf-800">Section 1: Culinary and medicinal herbs</h3>
                  <ul className="mt-4 space-y-2 text-sm leading-6 text-soil-700">
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Basil: 2 squares, 4 plants per square. Mid-May is an ideal start and it remains one of the key flavor crops in the plan.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Oregano: 2 squares, 1 plant per square. A hardy perennial that supports tomato beds and keeps paying off over time.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Parsley: 2 squares, 1 plant per square. Included as a practical vitamin-rich cut-and-come-again herb.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Thyme: 2 squares, 4 plants per square. Low-growing, drought-tolerant, and useful for pest pressure.</li>
                  </ul>
                </article>

                <article className="rounded-2xl border border-soil-200 bg-white p-5">
                  <h3 className="font-display text-xl font-semibold text-leaf-800">Section 2: Roots and green staples</h3>
                  <ul className="mt-4 space-y-2 text-sm leading-6 text-soil-700">
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Potatoes: 4 squares. Use 1 per square for large tubers or 4 per square for new potatoes. This is the main calorie crop in the layout.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Scallions or green onions: 2 squares, 16 per square. Useful as a year-round kitchen staple even in small space.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Green garlic: 2 squares, 16 per square. May planting is for stalks and small bulbs, not cured storage heads.</li>
                  </ul>
                </article>

                <article className="rounded-2xl border border-soil-200 bg-white p-5">
                  <h3 className="font-display text-xl font-semibold text-leaf-800">Section 3: Light fruit and trellised crops</h3>
                  <ul className="mt-4 space-y-2 text-sm leading-6 text-soil-700">
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Peppers: 3 squares, 1 per square. Shishito and Jalapeño remain practical coastal fits.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Cherry tomatoes: 2 squares, 1 trellised plant per square. Two plants is the intended light amount. The document specifically points toward productive fog-capable choices such as Sungold or Early Girl.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Bush beans: 3 squares, 9 per square. A practical protein-oriented crop that also fixes nitrogen in loam.</li>
                  </ul>
                </article>

                <article className="rounded-2xl border border-soil-200 bg-white p-5">
                  <h3 className="font-display text-xl font-semibold text-leaf-800">Section 4: CDC powerhouse health block</h3>
                  <ul className="mt-4 space-y-2 text-sm leading-6 text-soil-700">
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Swiss chard: 3 squares, 4 per square. CDC nutrient density score `89.27` and a top-tier year-round workhorse.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Lacinato kale: 3 squares, 1 per square. CDC score `49.07` with strong coastal reliability and good moth resistance.</li>
                    <li className="rounded-xl bg-soil-50 px-3 py-2">Beets: 2 squares, 9 per square. CDC score `87.08` for the greens, with both root and tops intended for use.</li>
                  </ul>
                </article>
              </div>

              <div className="mt-6 rounded-2xl border border-leaf-100 bg-leaf-50/70 p-5">
                <h3 className="font-medium text-leaf-900">Bottom line</h3>
                <p className="mt-2 text-sm leading-7 text-soil-700">
                  The strongest path at this site is to use the productivity of Elder and Mocho loams while managing the downsides of fog,
                  cool nights, and gopher pressure. The revised matrix favors a small trellised tomato count, practical peppers, bush beans,
                  and a dense powerhouse greens block rather than spreading the bed across too many fruiting crops.
                </p>
              </div>
            </GuideSection>

            <GuideSection
              id="sources"
              title="Sources"
              intro="These are the references listed in the imported location-specific document."
            >
              <div className="grid gap-3">
                {sources.map((source) => (
                  <a
                    key={source.url}
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-2xl border border-soil-200 bg-white px-4 py-3 text-sm text-soil-700 transition-colors hover:bg-soil-50"
                  >
                    {source.label}
                  </a>
                ))}
              </div>
            </GuideSection>
          </div>
        </div>
      </div>
    </div>
  )
}
