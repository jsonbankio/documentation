# GoLang SDK

[github](https://github.com/jsonbankio/go-sdk) | [pkg.go.dev](https://pkg.go.dev/github.com/jsonbankio/go-sdk)

## Installation

```shell
go get github.com/jsonbankio/go-sdk
```

## Initialize

JsonBank can be initialized with or without api keys.
<br>
Api Keys are only required when you want to access **private/secured** documents

::: code-group
```go [Without Api Keys]
package main

import "github.com/jsonbankio/go-sdk"

func main() {
	// Initialize the client
	jsb := jsonbank.InitWithoutKeys()
}
```

```go [With Api Keys]
package main

import "github.com/jsonbankio/go-sdk"

func main() {
	// Initialize the client
	jsb := jsonbank.Init(jsonbank.Config{
		Keys: jsonbank.Keys{
			Public:  "your public key",
			Private: "your private key",
		},
	})
}
```
:::

### Access Keys

- **Public key** — read-only. Use it to `Authenticate()` and to read your own **private** documents. Public documents need no key at all.
- **Private key** — write-only, only needed to **create**, **update** or **delete** documents.

### Check Authentication

To check if the user is authenticated, use the `Authenticated` method.
<br> Make sure to have called `Authenticate` method before.

```go 
authenticated, err := jsb.Authenticate()

if err != nil {
   panic(err)
}

fmt.Println("Authenticated:", jsb.Authenticated())
fmt.Println("Authenticated as:", authenticated.Username)
```

## Public Content Methods

Public contents do not require authentication.

### GetDocumentMeta()

Get a public document `meta` details either by `id` or `path`.
This method does not return the content of the document.
To get the content, use [GetContent](#getcontent) method.

::: code-group

```go [Code]
meta, err := jsb.GetDocumentMeta("jsonbank/sdk-test/index.json")
if err != nil {
	panic(err)
}

fmt.Println(meta.Id)          // id of the document
fmt.Println(meta.Project)     // project of the document
fmt.Println(meta.Name)        // name of the document
fmt.Println(meta.Path)        // path of the document
fmt.Println(meta.ContentSize) // size of the document
fmt.Println(meta.UpdatedAt)   // last update time
fmt.Println(meta.CreatedAt)   // creation time
```

```go [Result]
// meta is of type *types.DocumentMeta
type DocumentMeta struct {
	Id          string      `json:"id"`
	Name        string      `json:"name"`
	Project     string      `json:"project"`
	Path        string      `json:"path"`
	ContentSize ContentSize `json:"contentSize"`
	FolderId    string      `json:"folderId"`
	UpdatedAt   string      `json:"updatedAt"`
	CreatedAt   string      `json:"createdAt"`
}

type ContentSize struct {
	Number float64 `json:"number"`
	String string  `json:"string"`
}
```
:::

### GetContent()

Get a public document `content` either by `id` or `path`.
It returns the parsed json as `any`, so cast it to the type you expect.

::: code-group

```go [Code]
data, err := jsb.GetContent("jsonbank/sdk-test/index.json")
if err != nil {
	panic(err)
}

// data is of type any, cast it to use it
content := data.(map[string]interface{})
fmt.Println(content["author"]) // jsonbank
```

```json [Result]
{
  "name": "JsonBank SDK Test File",
  "author": "jsonbank"
}
```
:::

### GetContentAsString()

Get a public document `content` either by `id` or `path` as a string.
It returns the raw json string.

```go
data, err := jsb.GetContentAsString("jsonbank/sdk-test/index.json")
// data is a string
```

### GetGithubContent()

Get the contents of a public json file from github. This will read from the `default` branch of the repo.

<Note>
Referenced file must be a <b>public</b> json file.
</Note>

```go
data, err := jsb.GetGithubContent("org/repo/file.json")

// example
result, err := jsb.GetGithubContent("jsonbankio/documentation/github-test.json")

// result is of any type, cast it to use it
```

### GetGithubContentAsString()
Same as [GetGithubContent](#getgithubcontent) but returns the content as a string.

<Note>
Referenced file must be a <b>public</b> json file.
</Note>

```go
data, err := jsb.GetGithubContentAsString("org/repo/file.json")

// example
result, err := jsb.GetGithubContentAsString("jsonbankio/documentation/github-test.json")
```

## Access Own Content
Your own content is the documents in your projects. To read them, initialize with your api keys and authenticate first.
See [With Api Keys](#initialize) for more details.

<Note>
These methods need your <b>public</b> api key. Call <code>Authenticate()</code> before using them.
</Note>

### GetOwnContent()
Get one of your documents either by `id` or `path`. Works for private documents too.
It returns the parsed json as `any`.

```go
data, err := jsb.GetOwnContent("sdk-test/index.json")
if err != nil {
	panic(err)
}

content := data.(map[string]interface{})
```

### GetOwnContentAsString()
Same as [GetOwnContent](#getowncontent) but returns the raw json string.

```go
data, err := jsb.GetOwnContentAsString("sdk-test/index.json")
// data is a string
```

### GetOwnDocumentMeta()
Get the `meta` of one of your documents either by `id` or `path`.
Returns the same `*types.DocumentMeta` as [GetDocumentMeta](#getdocumentmeta).

```go
meta, err := jsb.GetOwnDocumentMeta("sdk-test/index.json")
```

### HasOwnDocument()
Check if one of your documents exists, either by `id` or `path`.

```go
exists := jsb.HasOwnDocument("sdk-test/index.json") // true
```

<Note>
Returns <code>false</code> instead of an error when the document is not found.
</Note>

## Managing Content
Create, update and delete documents in your projects.
The body structs live in the `types` package: `import "github.com/jsonbankio/go-sdk/types"`.

<Note>
These methods need your <b>private</b> api key.
</Note>

### CreateDocument()
Create a new document in a project.
`Folder` is optional, leave it out to create at the project root.
`Content` is a json string.

::: code-group

```go [Code]
doc, err := jsb.CreateDocument(types.CreateDocumentBody{
	Name:    "index.json",
	Project: "sdk-test",
	Folder:  "folder", // optional
	Content: `{ "name": "JsonBank SDK Test File", "author": "jsonbank" }`,
})
```

```go [Result]
// doc is of type *types.NewDocument
type NewDocument struct {
	Id        string `json:"id"`
	Name      string `json:"name"`
	Path      string `json:"path"`
	Project   string `json:"project"`
	CreatedAt string `json:"createdAt"`
	Exists    bool   `json:"exists"`
}
```
:::

### CreateDocumentIfNotExists()
Same as [CreateDocument](#createdocument), but if the document already exists it is fetched and returned instead of erroring.

```go
doc, err := jsb.CreateDocumentIfNotExists(types.CreateDocumentBody{
	Name:    "index.json",
	Project: "sdk-test",
	Content: `{ "name": "JsonBank SDK Test File", "author": "jsonbank" }`,
})

// when it already existed
fmt.Println(doc.Exists) // true
```

### UpdateOwnDocument()
Update the content of one of your documents either by `id` or `path`.
`content` is a json string.

::: code-group

```go [Code]
res, err := jsb.UpdateOwnDocument("sdk-test/index.json", `{
	"name": "JsonBank SDK Test File",
	"author": "jsonbank",
	"updated": true
}`)

fmt.Println(res.Changed) // true
```

```go [Result]
// res is of type *types.UpdatedDocument
type UpdatedDocument struct {
	Changed bool `json:"changed"`
}
```
:::

### DeleteDocument()
Delete one of your documents either by `id` or `path`.

```go
res, err := jsb.DeleteDocument("sdk-test/folder/new_doc.json")
// res.Deleted is true when the document was removed
```

## Folders
Group documents into folders inside a project.

### GetFolder()
Get a folder either by `id` or `path`.

::: code-group

```go [Code]
folder, err := jsb.GetFolder("sdk-test/folder")
```

```go [Result]
// folder is of type *types.Folder
type Folder struct {
	Id           string       `json:"id"`
	Name         string       `json:"name"`
	Path         string       `json:"path"`
	Project      string       `json:"project"`
	ParentFolder string       `json:"parentFolder"`
	CreatedAt    string       `json:"createdAt"`
	UpdatedAt    string       `json:"updatedAt"`
	Stats        *FolderStats `json:"stats,omitempty"`
}

type FolderStats struct {
	Documents float64 `json:"documents"`
	Folders   float64 `json:"folders"`
}
```
:::

### GetFolderWithStats()
Same as [GetFolder](#getfolder) but also fills in `Stats` (how many documents and folders are inside).

```go
folder, err := jsb.GetFolderWithStats("sdk-test/folder")

fmt.Println(folder.Stats.Documents)
fmt.Println(folder.Stats.Folders)
```

### CreateFolder()
Create a new folder in a project.
`Folder` is optional, use it to nest inside another folder.

```go
folder, err := jsb.CreateFolder(types.CreateFolderBody{
	Name:    "folder",
	Project: "sdk-test",
})
```

### CreateFolderIfNotExists()
Same as [CreateFolder](#createfolder), but if the folder already exists it is fetched and returned instead of erroring.

```go
folder, err := jsb.CreateFolderIfNotExists(types.CreateFolderBody{
	Name:    "folder",
	Project: "sdk-test",
})

// when it already existed
fmt.Println(folder.Exists) // true
```

## Uploading Files
Upload a json file straight from your file system.

### UploadDocument()
Reads a file from disk and creates a document from it.
`Name` and `Folder` are optional, `Name` defaults to the file name.

::: code-group

```go [Code]
doc, err := jsb.UploadDocument(types.UploadDocumentBody{
	FilePath: "./tests/upload.json",
	Project:  "sdk-test",
	Folder:   "folder", // optional
})
```

```go [Result]
// doc is of type *types.NewDocument
type NewDocument struct {
	Id        string `json:"id"`
	Name      string `json:"name"`
	Path      string `json:"path"`
	Project   string `json:"project"`
	CreatedAt string `json:"createdAt"`
	Exists    bool   `json:"exists"`
}
```
:::

## Error Handling
Methods return a `*jsonbank.RequestError` when something goes wrong. It has a `Code` you can check.

```go
folder, err := jsb.CreateFolder(types.CreateFolderBody{
	Name:    "folder",
	Project: "sdk-test",
})
if err != nil {
	// err is *jsonbank.RequestError
	if err.Code == "name.exists" {
		// folder already exists, ignore it or fetch it instead
	} else {
		panic(err)
	}
}
```

Common error codes:

- `notFound` — the document or folder does not exist.
- `name.exists` — a document or folder with that name already exists.

<Note>
<code>HasOwnDocument()</code> returns <code>false</code> instead of an error, and the
<code>...IfNotExists()</code> methods return the existing item with <code>Exists: true</code>.
</Note>

## Next steps

- [Concepts](/concepts/) — projects, paths, public vs private, and the key model.
- [Webhooks](/webhooks/) — get notified when your documents change.
- [Browse the other SDKs](/sdks/)
