/**
 * The site's content pages (logistics, buyer's guide, applications, quality,
 * origin…): one entry here plus one Markdown file per language, the same way
 * the articles work (see ../articles/index.js).
 *
 * The routes, the prerender, the sitemap, llms.txt, the breadcrumb and the
 * structured data are all generated from this list. To add a page:
 *   1. Write `<id>.en.md` (and `<id>.ru.md`) in this folder. Start at the first
 *      section: the page prints the H1 itself. `## Heading {#anchor}` sets a
 *      heading's link anchor; without it one is made from the heading text.
 *   2. Add an entry below, with a title, H1 and meta description for every
 *      language in `languages`.
 * A page is built only in the languages it lists: never an English page with
 * a Russian body, or the other way round.
 *
 * The build stops if a page or its text still contains "[owner:" or
 * "[verify]" (scripts/content-guard.mjs), and if an entry breaks one of the
 * rules in `pageProblems` below.
 *
 * Entry fields:
 *   id          the Markdown file name; for a nested path use a flat id
 *               ('buyers-guide-hs-codes' for /buyers-guide/import-and-hs-codes)
 *   path        the English path; the Russian page is /ru + path
 *   parent      the parent page's id, or null; it builds the breadcrumb, and
 *               a parent lists its children under its own text
 *   under       optional, on a page with no parent: a fixed page outside this
 *               registry that the page sits below, from FIXED_PARENTS ('/about'
 *               for /about/origin). The path must start with it; the breadcrumb
 *               and the language fallback go through it.
 *   section     the menu group (folder 21 builds the menu from it)
 *   schemaType  'WebPage' | 'CollectionPage' (a hub: lists its children) |
 *               'TechArticle' (a guide chapter) | 'DefinedTermSet' (the glossary) |
 *               'FAQPage' (the FAQ: its Markdown is the intro, the answers
 *               come from the database) | 'AboutPage' (about the company)
 *   place       optional: { en: [...], ru: [...] }, the place the page is
 *               about, smallest first; each item is a name or { name,
 *               alternateName: [...] }. The last one is the country. It becomes
 *               a schema.org Place the page is `about`, with no address or
 *               coordinates.
 *   languages   e.g. ['en', 'ru']
 *   title       { en, ru }: the <title>, 60 characters or fewer
 *   h1          { en, ru }
 *   meta        { en, ru }: the meta description, 155 characters or fewer
 *   navTitle    { en, ru }, optional: a shorter name for breadcrumbs and lists
 *   updated     'YYYY-MM-DD': shown on the page and used in the structured data
 *   priority    the sitemap priority, 0.1 to 1.0
 *   requestType optional: the request type the box at the end of the page
 *               opens, 'quote' for a price quote; default 'other' (a question)
 *   aboutTerm   optional: the anchor of a glossary term the page is about, for
 *               its structured data ('liquiritiae-radix'). An applications
 *               page needs none: its `about` lists the products that
 *               utils/productApplications.js links to it.
 */
export const PAGES = [
    {
        // Facts: the owner's trade terms (22–23 Oct 2026) and the sales rep's
        // logistics answers (24 Oct 2026); see _dev/tasks/08-logistics-page.
        id: 'logistics',
        path: '/logistics',
        parent: null,
        section: 'logistics',
        schemaType: 'WebPage',
        languages: ['en', 'ru'],
        title: {
            en: 'Licorice Root Shipping, Incoterms & Documents | Bogot Master',
            ru: 'Доставка корня солодки, Incoterms, документы | Bogot Master',
        },
        h1: {
            en: 'Shipping, Incoterms and documents',
            ru: 'Доставка, Incoterms и документы',
        },
        meta: {
            en: 'How licorice root ships from Khorezm, Uzbekistan: the Incoterms we quote, packing, loads per container or truck, routes and shipping documents.',
            ru: 'Как мы отправляем корень солодки из Хорезма: условия Incoterms, упаковка, загрузка контейнера и фуры, маршруты и отгрузочные документы.',
        },
        updated: '2026-12-25',
        priority: 0.7,
    },
    {
        // The guide's hub: it lists its chapters as they are published.
        id: 'buyers-guide',
        path: '/buyers-guide',
        parent: null,
        section: 'guide',
        schemaType: 'CollectionPage',
        languages: ['en', 'ru'],
        title: {
            en: "Licorice Root Buyer's Guide | Bogot Master",
            ru: 'Руководство покупателя корня солодки | Bogot Master',
        },
        h1: {
            en: "Licorice root buyer's guide",
            ru: 'Руководство покупателя корня солодки',
        },
        navTitle: { en: "Buyer's guide", ru: 'Руководство покупателя' },
        meta: {
            en: 'Practical answers for importers of licorice root: choosing a grade, reading a specification, shipping documents, ordering, HS codes and a glossary.',
            ru: 'Практические ответы для импортёров корня солодки: выбор фракции, как читать спецификацию, документы, заказ, коды ТН ВЭД и глоссарий.',
        },
        // The guide is about licorice root in general, not about particular
        // grades: its structured data points at the glossary's term for it.
        aboutTerm: 'liquiritiae-radix',
        updated: '2026-10-25',
        priority: 0.6,
    },
    {
        // Chapter 1 (Appendix B §B3; folder 28). The grade ranges are the
        // owner's (22–23 Oct 2026), approximate because slices are sorted by
        // hand; the processing facts are the sales rep's (23 Oct, 28.5). The
        // grade table is not typed in the text: its {{grade-table}} line is
        // filled from the product data (utils/productGrades.js).
        id: 'buyers-guide-choosing-a-grade',
        path: '/buyers-guide/choosing-a-grade',
        parent: 'buyers-guide',
        section: 'guide',
        schemaType: 'TechArticle',
        languages: ['en', 'ru'],
        title: {
            en: 'Choosing Licorice Root Forms and Grades | Bogot Master',
            ru: 'Как выбрать форму и фракцию корня солодки | Bogot Master',
        },
        h1: {
            en: 'Choosing a form and grade of licorice root',
            ru: 'Как выбрать форму и фракцию корня солодки',
        },
        navTitle: { en: 'Choosing a form and grade', ru: 'Выбор формы и фракции' },
        meta: {
            en: 'Which licorice root form suits your process, slice and tablet grades by root diameter in mm, peeled or unpeeled, and when to order a custom cut.',
            ru: 'Какая форма корня солодки подойдёт вашему производству: фракции слайсов и таблеток по диаметру, очищенный корень и нарезка под заказ.',
        },
        updated: '2026-12-25',
        priority: 0.6,
    },
    {
        // Chapter 2 (Appendix B §B3; folder 20). Limits only from texts read:
        // Ph. Eur. 0277 via the EMA report (4.0 % minimum) and photos of a printed edition (loss on drying, ash; _dev/photos/eu pharm), ГФ
        // ФС.2.5.0040.15, 21 CFR 184.1408, EU 2023/915; COA fields from WHO
        // TRS 1010 Annex 4. The annotated sample COA waits for a lab result.
        id: 'buyers-guide-reading-a-specification',
        path: '/buyers-guide/reading-a-specification',
        parent: 'buyers-guide',
        section: 'guide',
        schemaType: 'TechArticle',
        languages: ['en', 'ru'],
        title: {
            en: 'How to Read a Licorice Root Specification | Bogot Master',
            ru: 'Как читать спецификацию на корень солодки | Bogot Master',
        },
        h1: {
            en: 'Reading a specification and a certificate of analysis',
            ru: 'Как читать спецификацию и сертификат анализа',
        },
        navTitle: { en: 'Reading a specification', ru: 'Как читать спецификацию' },
        meta: {
            en: 'What each line of a licorice root specification means: glycyrrhizic acid, moisture, ash, foreign matter, microbiology, contaminants and the COA.',
            ru: 'Что означает каждая строка спецификации на корень солодки: глицирризиновая кислота, влажность, зола, примеси, микробиология, загрязнители и COA.',
        },
        updated: '2026-12-25',
        priority: 0.6,
    },
    {
        // Chapter 3 (Appendix B §B3; folder 19). Issuers from the owner,
        // 22–23 Oct 2026; one lot number on every document (24 Oct 2026).
        id: 'buyers-guide-shipping-documents',
        path: '/buyers-guide/shipping-documents',
        parent: 'buyers-guide',
        section: 'guide',
        schemaType: 'TechArticle',
        languages: ['en', 'ru'],
        title: {
            en: 'Licorice Root Shipping Documents Explained | Bogot Master',
            ru: 'Документы на отгрузку корня солодки | Bogot Master',
        },
        h1: {
            en: 'Documents for each shipment',
            ru: 'Документы на каждую партию',
        },
        navTitle: { en: 'Shipping documents', ru: 'Отгрузочные документы' },
        meta: {
            en: 'The documents with each load of licorice root from Uzbekistan: invoice, packing list, phytosanitary, origin and fumigation certificates, and what to check.',
            ru: 'Документы к каждой партии корня солодки из Узбекистана: инвойс, упаковочный лист, фитосанитарный сертификат, сертификат происхождения и что проверить.',
        },
        updated: '2026-12-26',
        priority: 0.6,
    },
    {
        // Chapter 4 (Appendix B §B3, Appendix A §A3; folder 19). Quotes are
        // valid 14 days (sales rep, 25 Dec 2026). No claims section: the owner
        // has no claims procedure yet.
        id: 'buyers-guide-samples-and-ordering',
        path: '/buyers-guide/samples-and-ordering',
        parent: 'buyers-guide',
        section: 'guide',
        schemaType: 'TechArticle',
        languages: ['en', 'ru'],
        // The box at the end asks for a price quote, not a general question.
        requestType: 'quote',
        title: {
            en: 'Licorice Root Samples, Quotes and Orders | Bogot Master',
            ru: 'Образцы, предложения и заказ корня солодки | Bogot Master',
        },
        h1: {
            en: 'Samples, quotations and orders',
            ru: 'Образцы, коммерческие предложения и заказ',
        },
        navTitle: { en: 'Samples and ordering', ru: 'Образцы и заказ' },
        meta: {
            en: 'How to buy licorice root from us: free samples, what to put in an enquiry, what a quotation contains, payment terms and the steps from order to dispatch.',
            ru: 'Как купить у нас корень солодки: бесплатные образцы, что указать в запросе, что в коммерческом предложении, оплата и путь от заказа до отгрузки.',
        },
        updated: '2026-12-25',
        priority: 0.6,
    },
    {
        // Terms of enquiry and quotation (folder 43.1). No claims procedure and
        // no advance percentage: the owner publishes neither.
        id: 'buyers-guide-quotation-terms',
        path: '/buyers-guide/quotation-terms',
        parent: 'buyers-guide',
        section: 'guide',
        schemaType: 'WebPage',
        languages: ['en', 'ru'],
        requestType: 'quote',
        title: {
            en: 'Licorice Root Quotation Terms | Bogot Master',
            ru: 'Условия предложения на корень солодки | Bogot Master',
        },
        h1: {
            en: 'Terms of enquiry and quotation',
            ru: 'Условия запроса и коммерческого предложения',
        },
        navTitle: { en: 'Quotation terms', ru: 'Условия предложения' },
        meta: {
            en: 'How long our licorice root quotation is valid, how free samples work, who signs the sales contract and what the contract for each order settles.',
            ru: 'Сколько действует наше предложение на корень солодки, как отправляются образцы, кто подписывает контракт и что в нём определяется.',
        },
        updated: '2026-12-26',
        priority: 0.5,
    },
    {
        // South Korea (folder 43.4). Claims no Korean approval or registration,
        // and no reply in Korean.
        id: 'buyers-guide-south-korea',
        path: '/buyers-guide/south-korea',
        parent: 'buyers-guide',
        section: 'guide',
        schemaType: 'WebPage',
        languages: ['en', 'ru'],
        requestType: 'quote',
        title: {
            en: 'Licorice Root Slices for South Korea | Bogot Master',
            ru: 'Слайсы солодки для Южной Кореи | Bogot Master',
        },
        h1: {
            en: 'Licorice root for buyers in South Korea',
            ru: 'Корень солодки для покупателей из Южной Кореи',
        },
        navTitle: { en: 'South Korea', ru: 'Южная Корея' },
        meta: {
            en: 'Slice grades for cooking, the rail and sea route to Korea, the HS code and duty, documents and free samples of licorice root from Uzbekistan.',
            ru: 'Фракции слайсов для кулинарии, маршрут в Корею по железной дороге и морем, код и пошлина, документы и бесплатные образцы корня солодки.',
        },
        updated: '2026-12-26',
        priority: 0.5,
    },
    {
        // Chapter 5 (Appendix B §B3). Sources are listed on the page.
        id: 'buyers-guide-hs-codes',
        path: '/buyers-guide/import-and-hs-codes',
        parent: 'buyers-guide',
        section: 'guide',
        schemaType: 'TechArticle',
        languages: ['en', 'ru'],
        title: {
            en: 'Licorice Root HS Code 1211.90 and Import Duty | Bogot Master',
            ru: 'Код ТН ВЭД корня солодки: 1211 90 860 1 | Bogot Master',
        },
        h1: {
            en: 'HS code and import duty for licorice root',
            ru: 'Код ТН ВЭД корня солодки и правила импорта',
        },
        navTitle: { en: 'Import rules and HS codes', ru: 'Коды ТН ВЭД и импорт' },
        meta: {
            en: 'Licorice root is HS 1211.90, extract is 1302.12. National codes and import duty for the EU, UK, US, China, Korea, Japan, India, Turkey and EAEU.',
            ru: 'Код ТН ВЭД корня солодки 1211 90 860 1, экстракта 1302 12 000 0. Пошлина и НДС, ввоз из Узбекистана по ставке 0 %, коды в узбекских документах.',
        },
        updated: '2026-12-22',
        priority: 0.6,
    },
    {
        // 60 terms, each a ### heading with its own anchor (the same in EN
        // and RU); their DefinedTerm data is read from the Markdown.
        id: 'buyers-guide-glossary',
        path: '/buyers-guide/glossary',
        parent: 'buyers-guide',
        section: 'guide',
        schemaType: 'DefinedTermSet',
        languages: ['en', 'ru'],
        title: {
            en: 'Licorice Root Trade Glossary | Bogot Master',
            ru: 'Глоссарий торговли корнем солодки | Bogot Master',
        },
        h1: {
            en: 'Glossary of licorice root trade terms',
            ru: 'Глоссарий терминов торговли корнем солодки',
        },
        navTitle: { en: 'Glossary', ru: 'Глоссарий' },
        meta: {
            en: 'Short definitions of 60 terms in licorice root trade: the plant and its chemistry, quality tests, Incoterms, payment, documents and product forms.',
            ru: 'Краткие определения 60 терминов торговли корнем солодки: растение и химия, анализы качества, Incoterms, оплата, документы и формы продукции.',
        },
        updated: '2026-12-25',
        priority: 0.5,
    },
    {
        // The hub: a forms-by-use table, then its sector pages, in the order
        // below (pharmaceutical, food, extraction, cosmetics, tobacco). Product pages link to the
        // sector pages from utils/productApplications.js.
        id: 'applications',
        path: '/applications',
        parent: null,
        section: 'applications',
        schemaType: 'CollectionPage',
        languages: ['en', 'ru'],
        title: {
            en: 'Licorice Root Applications by Industry | Bogot Master',
            ru: 'Применение корня солодки по отраслям | Bogot Master',
        },
        h1: {
            en: 'Where licorice root is used',
            ru: 'Где применяется корень солодки',
        },
        navTitle: { en: 'Applications', ru: 'Применение' },
        meta: {
            en: 'Which licorice root forms suit pharmaceutical, food, extraction, cosmetics and tobacco use, and the rules each sector works under.',
            ru: 'Какие формы корня солодки подходят для фармацевтики, пищи, косметики, табака и экстракции и какие правила действуют в каждой отрасли.',
        },
        updated: '2026-10-26',
        priority: 0.6,
    },
    {
        // Pharmacopoeia figures are cited on the page. No health claims, no
        // "pharmaceutical grade" or GMP.
        id: 'applications-pharmaceutical',
        path: '/applications/pharmaceutical',
        parent: 'applications',
        section: 'applications',
        schemaType: 'WebPage',
        languages: ['en', 'ru'],
        title: {
            en: 'Liquorice Root for Pharmaceutical Use | Bogot Master',
            ru: 'Корень солодки для фармацевтики | Bogot Master',
        },
        h1: {
            en: 'Licorice root for pharmaceutical manufacturing',
            ru: 'Корень солодки для фармацевтического производства',
        },
        navTitle: { en: 'Pharmaceutical use', ru: 'Для фармацевтики' },
        meta: {
            en: 'Liquorice root as a herbal substance: Ph. Eur. 0277, the EMA monograph, the Russian pharmacopoeia and the documents pharma buyers ask for.',
            ru: 'Корень солодки как лекарственное растительное сырьё: Ph. Eur. 0277, монография EMA, ФС.2.5.0040.15 и документы для фармацевтических закупок.',
        },
        updated: '2026-12-25',
        priority: 0.6,
    },
    {
        // Root only. The partner's extract is not offered for food: it is a
        // raw material for purification, not for direct use (sales rep,
        // 26 Oct 2026). The rules on extract in food stay, as rules. The EU
        // and US figures were read on EUR-Lex and GovInfo on 24 Oct 2026.
        // No health or nutrition claims.
        id: 'applications-food',
        path: '/applications/food-and-confectionery',
        parent: 'applications',
        section: 'applications',
        schemaType: 'WebPage',
        languages: ['en', 'ru'],
        title: {
            en: 'Licorice for Food, Drinks & Confectionery | Bogot Master',
            ru: 'Солодка для пищевой и кондитерской отрасли | Bogot Master',
        },
        h1: {
            en: 'Licorice root for food, drinks and confectionery',
            ru: 'Корень солодки для продуктов питания, напитков и кондитерских изделий',
        },
        navTitle: { en: 'Food and confectionery', ru: 'Пищевая отрасль' },
        meta: {
            en: 'Licorice root for sweets, drinks and tea: the forms, EU labelling and ochratoxin A limits, US limits and the documents food buyers ask for.',
            ru: 'Корень солодки для кондитерских изделий, напитков и чая: формы поставки, маркировка и охратоксин A в ЕС, нормы США, документы.',
        },
        updated: '2026-12-25',
        priority: 0.6,
    },
    {
        // Feedstock for extract makers. The partner, "Licorice Extract" LLC,
        // agreed in writing to be named (24 Oct 2026); its certificates are
        // never cited. No prices and no yields of our own.
        id: 'applications-extraction',
        path: '/applications/extraction',
        parent: 'applications',
        section: 'applications',
        schemaType: 'WebPage',
        languages: ['en', 'ru'],
        title: {
            en: 'Licorice Root for Extraction & Processing | Bogot Master',
            ru: 'Корень солодки для экстракции и переработки | Bogot Master',
        },
        h1: {
            en: 'Licorice root for extraction',
            ru: 'Корень солодки для экстракции',
        },
        navTitle: { en: 'Extraction', ru: 'Для экстракции' },
        meta: {
            en: "Licorice root as feedstock for extract makers: industrial and extraction grades, cut root, what to specify, yearly supply and our partner's extract.",
            ru: 'Корень солодки как сырьё для производителей экстрактов: промышленный и экстракционный сорта, резаный корень, спецификация, годовые поставки.',
        },
        updated: '2026-12-25',
        priority: 0.6,
    },
    {
        // INCI names read in CosIng, and Reg. (EC) No 1223/2009 read on
        // EUR-Lex, on 25 Oct 2026 (_dev/research/cosmetics-cosing.md). No skin
        // claims at all, not even CosIng's function names: claims belong to
        // the finished product's maker (Art. 20).
        id: 'applications-cosmetics',
        path: '/applications/cosmetics',
        parent: 'applications',
        section: 'applications',
        schemaType: 'WebPage',
        languages: ['en', 'ru'],
        title: {
            en: 'Licorice Root for Cosmetics Manufacturing | Bogot Master',
            ru: 'Корень солодки для производства косметики | Bogot Master',
        },
        h1: {
            en: 'Licorice root for cosmetic ingredients and products',
            ru: 'Корень солодки для косметических ингредиентов и продукции',
        },
        navTitle: { en: 'Cosmetics', ru: 'Для косметики' },
        meta: {
            en: 'Licorice root for cosmetics makers: INCI names checked in CosIng, the EU Cosmetics Regulation, and the specification and test data we can supply.',
            ru: 'Корень солодки для производителей косметики: названия INCI по базе CosIng, Регламент ЕС о косметике, спецификация и данные испытаний, которые мы передаём.',
        },
        updated: '2026-12-25',
        priority: 0.6,
    },
    {
        // Strictly B2B and neutral (the owner said yes, 23 Oct 2026): no
        // flavour, "smoother" or "milder" wording, nothing consumer-facing.
        // US law on law.cornell.edu, TPD and 2016/787 on EUR-Lex, read on
        // 26 Oct 2026 (_dev/research/tobacco-rules.md). The partner's extract
        // is not offered (a raw material for purification). No product links
        // or hub column until the sales rep names the forms tobacco buyers take.
        id: 'applications-tobacco',
        path: '/applications/tobacco',
        parent: 'applications',
        section: 'applications',
        schemaType: 'WebPage',
        languages: ['en', 'ru'],
        title: {
            en: 'Licorice Root for Tobacco Manufacturing | Bogot Master',
            ru: 'Корень солодки для табачной промышленности | Bogot Master',
        },
        h1: {
            en: 'Licorice root for tobacco manufacturing',
            ru: 'Корень солодки для табачного производства',
        },
        navTitle: { en: 'Tobacco', ru: 'Для табачной отрасли' },
        meta: {
            en: 'Licorice root for tobacco manufacturers: the US and EU rules on characterising flavours and ingredient reporting, our documents and the forms we supply.',
            ru: 'Корень солодки для табачной отрасли: правила США и ЕС о характерных ароматах и отчётности по ингредиентам, наши документы и формы поставки.',
        },
        updated: '2026-12-25',
        priority: 0.5,
    },
    {
        // The FAQ (folders 17–18). The Markdown is only the intro; the answers
        // come from the `faq` table through src/data/build-faq.json and are
        // shown by components/FaqList.jsx. Each answer's own date is on it.
        id: 'faq',
        path: '/faq',
        parent: null,
        section: 'guide',
        schemaType: 'FAQPage',
        languages: ['en', 'ru'],
        title: {
            en: 'Licorice Root FAQ: Grades, Samples, Shipping | Bogot Master',
            ru: 'Вопросы и ответы о корне солодки | Bogot Master',
        },
        h1: {
            en: 'Questions buyers ask',
            ru: 'Вопросы покупателей',
        },
        navTitle: { en: 'FAQ', ru: 'Вопросы и ответы' },
        meta: {
            en: 'Answers to buyers’ questions about our licorice root: forms and grades, samples, prices, payment, Incoterms, documents, HS codes and lead times.',
            ru: 'Ответы на вопросы покупателей о корне солодки: формы и фракции, образцы, цены, оплата, Incoterms, документы, коды ТН ВЭД и сроки.',
        },
        updated: '2026-12-25',
        priority: 0.7,
    },
    {
        // Folder 31. Facts: the sales rep's processing answers (22–24 Oct 2026;
        // task 28.5) and the product step lists (_dev/notes/db-scripts/
        // processing-lines.mjs). No figure here that the sales rep did not give.
        // The quality hub (/quality) does not exist yet, so the breadcrumb is
        // Home › Processing.
        id: 'quality-processing',
        path: '/quality/processing',
        parent: null,
        section: 'quality',
        schemaType: 'WebPage',
        languages: ['en', 'ru'],
        title: {
            en: 'Licorice Root Processing: Washing to Packing | Bogot Master',
            ru: 'Переработка корня солодки: от сырья до мешка | Bogot Master',
        },
        h1: {
            en: 'How we process licorice root',
            ru: 'Как мы перерабатываем корень солодки',
        },
        navTitle: { en: 'Processing', ru: 'Переработка' },
        meta: {
            en: 'Each step from dug root to packed bag: washing, peeling, steaming, cutting, drying, sorting and packing, and the checks we make along the way.',
            ru: 'Все этапы от выкопанного корня до упакованного мешка: мойка, очистка, пропаривание, нарезка, сушка, сортировка, упаковка и проверки по ходу.',
        },
        updated: '2026-12-25',
        priority: 0.6,
    },
    {
        // Folder 30. Facts: the sales rep (all root wild, dug across Khorezm all
        // year, the harvest permit; 22–24 Oct 2026) and the botany article's
        // sources, each stated once with its limit (audit Appendix B §2.11).
        id: 'about-origin',
        path: '/about/origin',
        parent: null,
        under: '/about',
        section: 'about',
        schemaType: 'AboutPage',
        languages: ['en', 'ru'],
        title: {
            en: 'Origin: Licorice from Khorezm, Uzbekistan | Bogot Master',
            ru: 'Происхождение: солодка из Хорезма | Bogot Master',
        },
        h1: {
            en: 'Where our licorice comes from',
            ru: 'Откуда наша солодка',
        },
        navTitle: { en: 'Origin', ru: 'Происхождение' },
        meta: {
            en: 'Where our Glycyrrhiza glabra root comes from: wild root dug across Khorezm, Uzbekistan, all year round, under a state permit.',
            ru: 'Откуда наш корень Glycyrrhiza glabra: дикорастущий, со всего Хорезма, заготовка круглый год по разрешению. Что известно о районах сбора, а что нет.',
        },
        place: {
            en: [{ name: 'Bogot district', alternateName: ['Bogʻot district', 'Bagat district'] }, 'Khorezm Region', 'Uzbekistan'],
            ru: [{ name: 'Боготский район', alternateName: ['Багатский район'] }, 'Хорезмская область', 'Узбекистан'],
        },
        updated: '2026-12-25',
        priority: 0.6,
    },
];

/** Fixed pages outside the registry a page may sit `under`: path → the string key of its name. */
export const FIXED_PARENTS = { '/about': 'about' };

export const SCHEMA_TYPES = ['WebPage', 'CollectionPage', 'TechArticle', 'DefinedTermSet', 'FAQPage', 'AboutPage'];

export const findPage = (id) => PAGES.find((p) => p.id === id);

export const pageByPath = (path) => PAGES.find((p) => p.path === path);

/** The short name of a page in a language: navTitle, else the H1. */
export const pageName = (page, code) => page.navTitle?.[code] || page.h1[code];

/** The page's ancestors, nearest last (for the breadcrumb). */
export function pageAncestors(page) {
    const chain = [];
    for (let p = findPage(page.parent); p; p = findPage(p.parent)) chain.unshift(p);
    return chain;
}

/** The pages whose parent is this page, in registry order. */
export const childPages = (page) => PAGES.filter((p) => p.parent === page.id);

/** First path segments of the registry pages ('logistics', 'buyers-guide'…). */
export const pageTopSegments = () => [...new Set(PAGES.map((p) => p.path.split('/')[1]))];

/**
 * Where the language switcher sends a reader of `routePath` who picks
 * language `code`: the same page if it exists in that language, else its
 * nearest ancestor that does, else the home page.
 */
export function pageRouteInLanguage(routePath, code) {
    const page = pageByPath(routePath);
    if (!page || page.languages.includes(code)) return routePath;
    const ancestors = pageAncestors(page);
    const fallback = [...ancestors].reverse().find((p) => p.languages.includes(code));
    return fallback ? fallback.path : (ancestors[0] || page).under || '/';
}

/** The fixed page above a page's whole trail ('/about'), or null. */
export const pageUnder = (page) => (pageAncestors(page)[0] || page).under || null;

/**
 * What is wrong with the registry, as a list of messages (empty when all is
 * well). The prerender stops the build on any of them. `bodyExists(id, code)`
 * is passed in by the caller, which can read the file system.
 */
export function pageProblems({ reservedPaths = [], liveLanguages = [], bodyExists } = {}) {
    const problems = [];
    const seen = { id: new Set(), path: new Set() };
    for (const page of PAGES) {
        const where = `page "${page.id || '?'}"`;
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(page.id || '')) problems.push(`${where}: id must be lowercase words joined by "-"`);
        if (!/^(\/[a-z0-9]+(-[a-z0-9]+)*)+$/.test(page.path || '')) problems.push(`${where}: path must look like /word or /word/word-word`);
        for (const key of ['id', 'path']) {
            if (seen[key].has(page[key])) problems.push(`${where}: ${key} "${page[key]}" is used twice`);
            seen[key].add(page[key]);
        }
        // Below a reserved route only when the page says it sits `under` it.
        if (reservedPaths.some((r) => page.path === r || (page.path.startsWith(`${r}/`) && r !== page.under))) {
            problems.push(`${where}: path ${page.path} clashes with an existing route`);
        }
        if (page.parent != null && !findPage(page.parent)) problems.push(`${where}: parent "${page.parent}" is not in the registry`);
        if (page.under != null) {
            if (!FIXED_PARENTS[page.under]) problems.push(`${where}: under must be one of ${Object.keys(FIXED_PARENTS).join(', ')}`);
            if (page.parent != null) problems.push(`${where}: a page with a parent cannot also be under ${page.under}`);
            if (!page.path?.startsWith(`${page.under}/`)) problems.push(`${where}: the path must start with ${page.under}/`);
        }
        if (page.place != null) {
            for (const code of page.languages || []) {
                const chain = page.place[code];
                const ok = Array.isArray(chain) && chain.length > 0 &&
                    chain.every((p) => (typeof p === 'string' ? p : p?.name)?.trim());
                if (!ok) problems.push(`${where}: place needs a list of place names in "${code}"`);
            }
        }
        if (!SCHEMA_TYPES.includes(page.schemaType)) problems.push(`${where}: schemaType must be one of ${SCHEMA_TYPES.join(', ')}`);
        if (page.requestType != null && !['quote', 'other'].includes(page.requestType)) problems.push(`${where}: requestType must be 'quote' or 'other'`);
        if (page.aboutTerm != null && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(page.aboutTerm)) problems.push(`${where}: aboutTerm must be a glossary anchor such as 'liquiritiae-radix'`);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(page.updated || '')) problems.push(`${where}: updated must be YYYY-MM-DD`);
        if (!(page.priority >= 0.1 && page.priority <= 1)) problems.push(`${where}: priority must be between 0.1 and 1.0`);
        if (!page.languages?.length) problems.push(`${where}: no languages`);
        for (const code of page.languages || []) {
            if (liveLanguages.length && !liveLanguages.includes(code)) problems.push(`${where}: "${code}" is not a live language`);
            for (const field of ['title', 'h1', 'meta']) {
                if (!page[field]?.[code]) problems.push(`${where}: no ${field} in "${code}"`);
            }
            if (page.title?.[code]?.length > 60) problems.push(`${where}: the ${code} title is ${page.title[code].length} characters (60 at most)`);
            if (page.meta?.[code]?.length > 155) problems.push(`${where}: the ${code} meta description is ${page.meta[code].length} characters (155 at most)`);
            if (bodyExists && !bodyExists(page.id, code)) problems.push(`${where}: no text file ${page.id}.${code}.md`);
        }
    }
    return problems;
}
