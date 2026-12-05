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
    req.on("error", (err) => reject(err));
  });
}

function extractIdFromUrl(url, prefix) {
  if (!url.startsWith(prefix)) return null;
  const parts = url.split("/");
  const id = Number(parts[2]);
  return Number.isNaN(id) ? null : id;
}

const server = http.createServer(async (req, res) => {
  const { method, url } = req;

  if (method === "GET" && url === "/") {
    sendJson(res, 200, {
      success: true,
      message: "Product Management API - Full CRUD (Part 06)",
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

  if (method === "GET" && url.startsWith("/products/")) {
    const productId = extractIdFromUrl(url, "/products/");
    if (productId === null) {
      sendJson(res, 400, { success: false, message: "Invalid product ID format." });
      return;
    }

    try {
      const products = await getProducts();
      const product = products.find((p) => p.id === productId);

      if (!product) {
        sendJson(res, 404, { success: false, message: `Product with ID ${productId} not found.` });
        return;
      }

      sendJson(res, 200, { success: true, data: product });
    } catch (error) {
      sendJson(res, 500, { success: false, message: "Server error" });
    }
    return;
  }

  if (method === "POST" && url === "/products") {
    try {
      const body = await parseRequestBody(req);
      const { title, price, category } = body;

      if (!title || typeof title !== "string" || title.trim() === "") {
        sendJson(res, 400, { success: false, message: "Field 'title' is required." });
        return;
      }
      if (price === undefined || typeof price !== "number" || price <= 0) {
        sendJson(res, 400, { success: false, message: "Field 'price' must be a positive number." });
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
        sendJson(res, 400, { success: false, message: "Malformed JSON payload" });
        return;
      }
      sendJson(res, 500, { success: false, message: "Failed to create product" });
    }
    return;
  }

  if (method === "PUT" && url.startsWith("/products/")) {
    const productId = extractIdFromUrl(url, "/products/");
    if (productId === null) {
      sendJson(res, 400, { success: false, message: "Invalid product ID format." });
      return;
    }

    try {
      const body = await parseRequestBody(req);
      const { title, price, category } = body;

      if (!title || typeof title !== "string" || title.trim() === "") {
        sendJson(res, 400, { success: false, message: "Field 'title' is required." });
        return;
      }
      if (price === undefined || typeof price !== "number" || price <= 0) {
        sendJson(res, 400, { success: false, message: "Field 'price' must be a positive number." });
        return;
      }

      const products = await getProducts();
      const productIndex = products.findIndex((p) => p.id === productId);

      if (productIndex === -1) {
        sendJson(res, 404, { success: false, message: `Product with ID ${productId} not found.` });
        return;
      }

      products[productIndex] = {
        id: productId,
        title: title.trim(),
        price,
        category: category || products[productIndex].category || "General",
      };

      await saveProducts(products);

      sendJson(res, 200, {
        success: true,
        message: `Product ${productId} updated successfully`,
        data: products[productIndex],
      });
    } catch (error) {
      if (error.message === "Invalid JSON payload") {
        sendJson(res, 400, { success: false, message: "Malformed JSON payload" });
        return;
      }
      sendJson(res, 500, { success: false, message: "Failed to update product" });
    }
    return;
  }

  if (method === "DELETE" && url.startsWith("/products/")) {
    const productId = extractIdFromUrl(url, "/products/");
    if (productId === null) {
      sendJson(res, 400, { success: false, message: "Invalid product ID format." });
      return;
    }

    try {
      const products = await getProducts();
      const productIndex = products.findIndex((p) => p.id === productId);

      if (productIndex === -1) {
        sendJson(res, 404, { success: false, message: `Product with ID ${productId} not found.` });
        return;
      }

      const [deletedProduct] = products.splice(productIndex, 1);
      await saveProducts(products);

      sendJson(res, 200, {
        success: true,
        message: `Product ${productId} deleted successfully`,
        data: deletedProduct,
      });
    } catch (error) {
      sendJson(res, 500, { success: false, message: "Failed to delete product" });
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
