# لابتوب إمبورت — موقع الأجهزة

موقع ثابت (Static) لعرض الأجهزة المستوردة المتاحة، سعر كل جهاز، وصفحة تفاصيل لكل واحد.
مبني بـ HTML/CSS/JS بسيط بدون أي مكتبات، والكتالوج كله بيتقرأ من ملف JSON واحد.

- الصفحة الرئيسية: `index.html` (فيها الفلاتر والبحث)
- صفحة كل جهاز: `laptop/<id>/index.html` أو `desktop/<id>/index.html`
- البيانات: `data/machines.json`

---

## إزاي تضيف جهاز جديد

### ١. ضيف الجهاز في `data/machines.json`

افتح الملف، وفي آخر قائمة `machines` ضيف كائن جديد قبل القوس `]`، وبعد آخر جهاز بكومة.
خد الكائن ده واملا الفراغات:

```json
{
  "id": "dell-precision-7550",
  "form": "laptop",
  "brand": "Dell",
  "title": "Precision 7550 — Core i7 جيل 10",
  "condition": "حالة ممتازة (وصف المورد)",
  "price": 24000,
  "added": "2026-12-17",
  "specs": [
    { "label": "المعالج", "value": "Core i7 جيل 10" },
    { "label": "الرامات", "value": "16 جيجا" },
    { "label": "التخزين", "value": "512 جيجا SSD" },
    { "label": "كرت الشاشة", "value": "NVIDIA — 4 جيجا" },
    { "label": "الشاشة", "value": "15.6 بوصة" }
  ],
  "notes": ["حالة الجهاز من كلام المورد."],
  "uncertain": [],
  "images": [],
  "image_kind": null
}
```

قواعد لازم تلتزم بيها:

- `id`: حروف إنجليزي صغيرة وأرقام وشُرَط بس، ومن غير مسافات، وميتكررش.
- `form`: `laptop` أو `desktop`. المكاتب بتظهر في قسم لوحدها.
- `price`: السعر اللي انت بتبيعه بيه، رقم بدون فواصل ولا كلمة جنيه.
- `specs`: أول ٤ مواصفات هما اللي بيظهروا في الكارت، والباقي في صفحة الجهاز.
- `condition`: كلام المورد زي ما هو. لو مش موجود سيبه `null`.
- `notes`: أي حاجة مش مؤكدة تتكتب هنا (موديل كارت الشاشة، جيل المعالج، حالة الجهاز).
- `uncertain`: أسماء الحقول اللي **مش مؤكدة** (`model`, `gpu`, `cpu`). لو فيها `model`، الموقع بيكتب "الموديل بيتأكد عند الطلب" بدل ما يخترع موديل.
- **ممنوع** تكتب ضمان في أي مكان. الأجهزة دي مفيش عليها ضمان مكتوب.
- **ممنوع** تكتب سعر المورد أو أي حاجة عن مصدر الجهاز. الموقع بيوري سعر البيع بس.

### ٢. حط صور الجهاز (اختياري)

حط الصور في `assets/img/` وسمّيها بنفس الـ `id`، مثلًا `assets/img/dell-precision-7550.jpg`، وبعدين في الكائن:

```json
"images": ["assets/img/dell-precision-7550.jpg"],
"image_kind": "actual"
```

- `"actual"` لو دي صورة الجهاز نفسه.
- `"illustrative"` لو دي صورة للموديل من النت — الموقع بيحط تحتها سطر "الصور للطراز، والجهاز نفسه بيتأكد قبل الشحن." تلقائيًا.
- صورة `"actual"` بتتمط للسكة كلها (بتتقص من النص)، فالأحسن صورة مقصوصة على الجهاز نفسه وهو مستقيم، مش صورة بعيدة الجهاز فيها صغير. صورة `"illustrative"` بتظهر كاملة من غير قص.

لو مفيش صور، الموقع بيرسم مكان الصورة لوحة هادية: رسمة لابتوب بخط رفيع + اسم الماركة، بنفس مقاس وسطاحية الصور التانية، وسطر "الصورة قريباً · والجهاز نفسه بيتأكد قبل الشحن" في نفس الشريط اللي تحت الصورة في كل الكروت، فمفيش مكان فاضي بيبان. الاسم والمواصفات والسعر بيتكتبوا تحت الصورة زي أي كارت تاني.

### ٣. ابني الموقع وارفعه

```bash
node build.mjs
git add -A && git commit -m "add: dell precision 7550" && git push
```

GitHub Pages هيعمل نشر لوحده في خلال دقيقة تقريبًا.

---

## السلة وإتمام الطلب

- السلة صفحة لوحدها: `cart/`، والطلب بيتكتب في `checkout/`.
- السلة محفوظة في المتصفح (localStorage) يعني بتفضل موجودة لو قفلت الصفحة ورجعت تاني.
- كل موديل أقصى كمية ليه ٢، لأن الكميات محدودة. السلة بترفض الزيادة عن كده.
- الشحن مش محسوب في السلة، لأن سعره بيتحدد حسب المحافظة. الإجمالي في السلة هو تمن الأجهزة بس، ومكتوب جنبه إن الشحن بيتحدد حسب المحافظة.
- لما العميل يكمّل الطلب، الموقع بيجهّز نص الطلب كامل (كل جهاز وكميته وسعره والإجمالي وبيانات العميل) وبيبعته على واتساب رقم الموقع. النص بيظهر على الشاشة كمان مع زرار نسخ، عشان يشتغل لو واتساب عمل مشكلة.
- مفيش دفع أونلاين على الموقع خالص: الدفع عند الاستلام، والطلب بيتأكد على واتساب.

---

## أوامر مفيدة

| الأمر | بيعمل إيه |
|---|---|
| `node build.mjs` | يبني `index.html` وصفحات الأجهزة من `data/machines.json` |
| `python3 -m http.server 8000` | يعرض الموقع على جهازك قبل الرفع (`http://localhost:8000`) |

**مهم:** `index.html` وصفحات الأجهزة ملفات مولّدة. متعدّلهمش بإيدك، أي تعديل بيتكتب فوقه في البناء الجاي. عدّل `data/machines.json` وبس.

## لو بتضيف جهاز من الموبايل

بلّغ إنستنكت بالجهاز (الموديل، المعالج، الرامات، التخزين، الشاشة، كارت الشاشة، حالة الجهاز، وسعرك)، وهو بيضيفه في `data/machines.json` ويعمل build ويرفع.

---

## English (for whoever maintains this)

Static site, no build dependencies beyond Node 18+.

- `data/machines.json` is the single source of truth for the catalogue.
- `node build.mjs` regenerates `index.html` and `laptop|desktop/<id>/index.html`.
- Generated HTML is disposable: never edit it by hand.
- `assets/styles.css` and `assets/app.js` are hand-written; fonts are self-hosted in `assets/fonts/`.
- Deploy: push to `main`; GitHub Pages serves the repo root.
- `cart/index.html` and `checkout/index.html` are generated too; the cart lives in localStorage (`li_cart_v1`) and `assets/data.js` carries the catalogue to the client (also generated, never edit it).
- Orders are handed to WhatsApp as pre-typed text; nothing is charged online.

Hard rules enforced by design, keep them when editing:

1. No warranty claim anywhere on the site.
2. Never publish a spec that is listed in a machine's `uncertain` array as fact.
3. The supplier price and the source are never on the site. Sale price only.
4. A product image that is not the actual unit must be marked illustrative.
