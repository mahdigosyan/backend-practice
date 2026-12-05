# Section 02: File-Based RESTful API (Native Node.js)

In this section, a complete RESTful CRUD API was built using purely native Node.js core modules (`node:http`, `node:fs/promises`, and `node:url`) without any external dependencies or frameworks like Express.

---

## 🎯 Learning Objectives & Core Concepts

1. **HTTP Server Architecture:** Building servers using `node:http` and dispatching requests manually.
2. **ESM Path Resolution:** Using `new URL(..., import.meta.url)` for reliable, cross-platform file paths.
3. **Request Body Streaming:** Reading request payloads as incoming data chunks (`req.on('data')`, `req.on('end')`) wrapped in a Promise.
4. **File Persistence:** Asynchronously reading and writing JSON records to disk with `readFile` and `writeFile`.
5. **RESTful Design & HTTP Status Codes:**
   - `200 OK`: Successful reads, updates, and deletions.
   - `201 Created`: Successful resource creation via `POST`.
   - `400 Bad Request`: Input validation failures and malformed JSON payloads.
   - `404 Not Found`: Target resources or undefined routes.
   - `500 Internal Server Error`: Unhandled file or server-level errors.

---

## 📂 Project Structure
```text
sections/02-file-based-api/
├── 01-server-review/               # Native HTTP review & basic routing
├── 02-json-response-helper/        # Standardized JSON response helper (sendJson)
├── 03-read-products-from-file/     # Async file reading with node:fs/promises
├── 04-get-product-by-id/           # Dynamic routing (/products/:id) & validation
├── 05-create-product/              # POST handler with stream parsing & auto-ID
└── 06-update-and-delete/           # Full CRUD (GET, POST, PUT, DELETE)



🚀 API Endpoints Reference (Part 06)

Method	Endpoint	Description	Status Code
GET	/	API status and welcome message	200 OK
GET	/products	Retrieve all products	200 OK
GET	/products/:id	Retrieve single product by numeric ID	200 OK / 404 Not Found
POST	/products	Create a new product	201 Created / 400 Bad Request
PUT	/products/:id	Update an existing product	200 OK / 404 Not Found
DELETE	/products/:id	Delete a product by ID	200 OK / 404 Not Found


🧪 How to Run and Test

    Run the completed CRUD server:


       node sections/02-file-based-api/06-update-and-delete/index.mjs
   
Test endpoints using Postman or cURL on http://localhost:3001.



---

### گام ۳: کامیت مستندات و جمع‌بندی سکشن ۲

```bash
git add sections/02-file-based-api/README.md
git commit -m "docs: add comprehensive README for section 02 file-based API"
git push origin main


