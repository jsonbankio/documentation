# JSB Query

Every endpoint that returns a document can also **shape** that document for you.
Add `?query=` to the URL and JsonBank transforms the JSON before it reaches you:
grab a single field, slice an array, find a record, count things, all without
pulling the whole document and filtering it yourself.

No SDK or setup required, just a URL. If you're new to JsonBank, start with
[Concepts](/concepts/).

## How a query looks

A query is a **filter** followed by its **arguments**, separated by dashes:

```
?query=filter-arg1-arg2
```

That reads as `filter(arg1, arg2)`. A few real ones:

- `?query=has-author`: does the document have an `author` key?
- `?query=pick-name`: keep only the `name` field.
- `?query=slice-0-2`: the first two items of an array.

## Try it

These run against a real public document, `jsonbank/sdk-test/index.json`, which
looks like this:

```json
{ "name": "JsonBank SDK Test File", "author": "jsonbank" }
```

Each example has a **curl** tab and a **js** tab. Flip between them, then hit
**Run** to call the live API right here. The `js` tabs use the JavaScript SDK's
query helpers and assume this one-time setup:

```js
import { JsonBank, jsb_query_filters, $var, $raw, $json } from "jsonbank";

const jsb = new JsonBank(); // public docs need no keys
```

<JsbExample doc="jsonbank/sdk-test/index.json" query="keys" />

<JsbExample doc="jsonbank/sdk-test/index.json" query="pick-name" />

Swap `pick` for `omit` to get the opposite result.

## A bigger document

Most filters operate on arrays. The rest of this guide uses two real public docs,
so every example below runs live.

**`jsonbank/tests/countries.json`** is an object with a `countries` array (51 of them):

```json
{
  "countries": [
    { "name": "Afghanistan", "code": "AF", "capital": "Kabul", "region": "Asia", "population": 38928346, "currency": "AFN" },
    { "name": "Albania", "code": "AL", "capital": "Tirana", "region": "Europe", "population": 2877797, "currency": "ALL" }
  ]
}
```

**`jsonbank/tests/numbers.json`** is a plain list: `[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]`.

## Chaining filters

Separate filters with a **comma** (`,`) and they run left → right, each result
feeding the next. The countries live under a `countries` key,
so we usually `get-countries` first:

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,map-name,slice-0-3" />

That's `get-countries` (the array) → `map-name` (just the names) → `slice-0-3`
(the first three).

Pick a single country and trim it down:

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries[0],pick-name-capital" />

## Reaching into nested data

Arguments that point at a location use **dot and bracket** paths, just like
JavaScript. `countries[4]` is the fifth country:

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries[4].name" />

<JsbExample doc="jsonbank/tests/countries.json" query="has-countries[0].capital" />

## Scalar results and `$value`

When a query ends on a plain value (a string, number or boolean rather than an
object or array), JsonBank wraps it in a `$value` envelope so the response stays
valid JSON:

<JsbExample doc="jsonbank/tests/numbers.json" query="sum" />

Objects and arrays come back as-is, no wrapper.

## Trickier arguments: `var()`, `raw()`, `json()`

Dashes separate arguments and commas separate filters. When an argument
*contains* a dash or comma, or is a whole object, move it into its own URL
parameter and point at it.

**`var(name)`**: use the value of `&name=…`. If it has commas, it becomes a list:

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,mapPick-var(fields)" extra="fields=name,capital" />

**`raw(name)`**: same, but the value is taken **literally** (never split on
commas). Use it for a single path that contains punctuation:

<JsbExample doc="jsonbank/tests/countries.json" query="at-raw(path)" extra="path=countries[4].name" />

**`json(name)`**: the value is parsed as **JSON**, so you can pass objects and
arrays. This is what the matching filters expect:

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,filter-json(match),map-name" extra='match={"currency":"EUR"}' />

<Note>
For large or awkward values, <code>json()</code> also accepts base64: <code>&match=b64(eyJjdXJyZW5jeSI6IkVVUiJ9)</code>.
</Note>

## Where you can use it

Any endpoint that returns a document accepts `?query=`:

| Endpoint | Document |
|---|---|
| `GET /f/{username}/{project}/{file}` | a public file, by path |
| `GET /f/{id}` | a public file, by id |
| `GET /gh/{owner}/{repo}/{file}` | a public file from GitHub |
| `GET /v1/file/{path-or-id}` | your own file (send your public key header) |

<Note>
Metadata endpoints (<code>/meta/…</code>) don't return document content, so they can't be queried.
</Note>

## Limits & errors

Documents larger than **2&nbsp;MB** can't be queried. Errors come back as
`{ "error": { "code": …, "message": … } }`. Try an unknown filter:

<JsbExample doc="jsonbank/sdk-test/index.json" query="notafilter" />

| Code | Means |
|---|---|
| `invalidQuery` | unknown filter name |
| `invalidJson` | the stored document isn't valid JSON |
| `badQuery` | a filter ran but the arguments didn't fit |
| `resultUndefined` | the query resolved to nothing |
| `query.tooLarge` | document is over 2&nbsp;MB |

## Filter reference

Every filter is listed below with a button to run it. Each does one small
transform; chain them with commas (see [Chaining](#chaining-filters)) to go
further. Examples run against the `countries` and `numbers` docs above; the
array/collection ones start with `get-countries` so what you get back is **that
filter's** own output.

<Note>
The filter names mirror their <a href="https://lodash.com" target="_blank">lodash</a> counterparts, so they'll look familiar if you've used it. Knowing lodash is not a requirement.
</Note>

**Array**

### chunk
Break an array into smaller arrays of `n`.

<JsbExample doc="jsonbank/tests/numbers.json" query="chunk-3" />

### first
The first item.

<JsbExample doc="jsonbank/tests/numbers.json" query="first" />

### last
The last item.

<JsbExample doc="jsonbank/tests/numbers.json" query="last" />

### nth
The item at a position (0-based).

<JsbExample doc="jsonbank/tests/numbers.json" query="nth-3" />

### reverse
Reverse the order.

<JsbExample doc="jsonbank/tests/numbers.json" query="reverse" />

### slice
A sub-range by position, from `start` up to (not including) `end`.

<JsbExample doc="jsonbank/tests/numbers.json" query="slice-2-5" />

### take
The first `n` items.

<JsbExample doc="jsonbank/tests/numbers.json" query="take-3" />

### takeRight
The last `n` items.

<JsbExample doc="jsonbank/tests/numbers.json" query="takeRight-3" />

### mapPick
From an array of objects, keep only these keys on each one.

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,take-2,mapPick-name-code" />

### mapOmit
From an array of objects, drop these keys from each one.

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,take-2,mapOmit-name-code" />

**Object**

### get
Pull out a value by path: dots for keys, `[n]` for array positions.

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries[0].capital" />

### at
Pull values at one or more paths. Always returns an array. One path with
`raw()`, or several with a `json()` array:

<JsbExample doc="jsonbank/tests/countries.json" query="at-raw(path)" extra="path=countries[4].name" />

<JsbExample doc="jsonbank/tests/countries.json" query="at-json(paths)" extra='paths=["countries[0].name","countries[4].name"]' />

### has
Check whether a path exists (true/false).

<JsbExample doc="jsonbank/tests/countries.json" query="has-countries[0].name" />

### keys
The keys of an object.

<JsbExample doc="jsonbank/tests/countries.json" query="keys" />

### values
The values of an object.

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries[0],values" />

### omit
The object without these keys.

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries[0],omit-code-population" />

### pick
The object with only these keys.

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries[0],pick-name-capital" />

**Type**

### castArray
Wrap a value in an array (arrays are left as-is).

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries[0],castArray" />

### isArray
Is the value an array? `get-countries` is; the whole document isn't:

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,isArray" />

<JsbExample doc="jsonbank/tests/countries.json" query="isArray" />

**Collection**

Several of these take a **matcher**: a field name (matches where it's truthy), a
`json()` object `{field: value}`, or a `json()` `[field, value]` pair.

### find
The first item that matches. Here by an object, then by a `[field, value]` pair:

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,find-json(match)" extra='match={"region":"Europe"}' />

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,find-json(match)" extra='match=["currency","EUR"]' />

### findLast
The last item that matches (like `find`, from the end).

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,findLast-json(match)" extra='match={"region":"Europe"}' />

### filter
Every item that matches.

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,filter-json(match)" extra='match={"region":"Oceania"}' />

### reject
Every item that does **not** match (the opposite of `filter`). Each country is
slimmed first so the result is easy to scan:

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,mapPick-name-region,reject-json(match)" extra='match={"region":"Asia"}' />

### size
How many: an array's length, or an object's number of keys.

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,size" />

### every
Are **all** items a match? (true/false). A field name checks it's truthy on every
item; a `json()` object checks fields:

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,every-name" />

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,every-json(c)" extra='c={"region":"Europe"}' />

### orderBy
Sort by a field, with a direction (`asc` or `desc`). Slimmed to name + population
here:

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,mapPick-name-population,orderBy-population-desc" />

### sortBy
Sort by a field, ascending.

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,mapPick-name-population,sortBy-population" />

### shuffle
Randomly reorder a list (run it a couple of times).

<JsbExample doc="jsonbank/tests/numbers.json" query="shuffle" />

### map
Pull one field out of every item.

<JsbExample doc="jsonbank/tests/countries.json" query="get-countries,take-3,map-name" />

**Number**

### max
The largest value in a list of numbers.

<JsbExample doc="jsonbank/tests/numbers.json" query="max" />

### min
The smallest value.

<JsbExample doc="jsonbank/tests/numbers.json" query="min" />

### sum
Add up all the numbers.

<JsbExample doc="jsonbank/tests/numbers.json" query="sum" />
