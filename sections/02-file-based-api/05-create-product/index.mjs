import http from "node:http";
import { readFile, writeFile } from "node:fs/promises";

const PORT = 3001;
const productsFileUrl = new URL("./data/products.json", import.meta.url);

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

async function getProducts() {
  const fileContents = await readFile(productsFileUrl, "utf-8");
  return JSON.parse(fileContents);
}

async function saveProducts(products) {
  await writeFile(productsFileUrl, JSON.stringify(products, null, 2), "utf-8");
}

function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        const parsed = JSON.parse(body);
        resolve(parsed);
      } catch (error) {
        reject(new Error("Invalid JSON payload"));
      }
    });

    req.on("error", (err) => {
      reject(err);
    });
  });
}

const server = http.createServer(async (req, res) => {
  const { method, url } = req;

  // ۱. روت صفحه اصلی
  if (method === "GET" && url === "/") {
    sendJson(res, 200, {
      success: true,
      message: "Welcome to Product API (Part 05 - Create Product)",
    });
    return;
  }

  if (method === "GET" && url === "/products") {
    try {
      const products = await getProducts();
      sendJson(res, 200, {
        success: true,
        count: products.length,
        data: products,
      });
    } catch (error) {
      console.error("Error loading products:", error);
      sendJson(res, 500, { success: false, message: "Could not load products" });
    }
    return;
  }

  if (method === "POST" && url === "/products") {
    try {
      const body = await parseRequestBody(req);

      const { title, price, category } = body;

      if (!title || typeof title !== "string" || title.trim() === "") {
        sendJson(res, 400, {
          success: false,
          message: "Field 'title' is required and must be a non-empty string.",
        });
        return;
      }

      if (price === undefined || typeof price !== "number" || price <= 0) {
        sendJson(res, 400, {
          success: false,
          message: "Field 'price' is required and must be a positive number.",
        });
        return;
      }

      const products = await getProducts();

      const nextId = products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;

      const newProduct = {
        id: nextId,
        title: title.trim(),
        price,
        category: category || "General",
      };

      products.push(newProduct);

      await saveProducts(products);

      sendJson(res, 201, {
        success: true,
        message: "Product created successfully",
        data: newProduct,
      });
    } catch (error) {
      if (error.message === "Invalid JSON payload") {
        sendJson(res, 400, { success: false, message: "Malformed JSON sent in request body" });
        return;
      }

      console.error("Error creating product:", error);
      sendJson(res, 500, { success: false, message: "Failed to create product" });
    }
    return;
  }

  sendJson(res, 404, {
    success: false,
    message: "Route not found",
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
