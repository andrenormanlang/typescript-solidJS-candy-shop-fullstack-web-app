import type { APIEvent } from "@solidjs/start/server";
import prisma from "../../../lib/prisma";
import { json } from "@solidjs/router";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";

// Get a single product
export async function GET(event: APIEvent) {
  const { params } = event;
  const productId = Number(params.productId);
  try {
    const product = await prisma.product.findUniqueOrThrow({
      where: { id: productId },
    });
    return json({ status: "success", data: product });
  } catch (error) {
    console.error(`Error finding product with id ${productId}`, error);
    return json({ status: "error", message: "Product not found" }, { status: 404 });
  }
}

// Update the stock of a product. Anyone can call this, so nothing else can be changed.
export async function PUT(event: APIEvent) {
  const { params } = event;
  const productId = Number(params.productId);
  const data = await event.request.json();
  if (!Number.isInteger(data?.stock_quantity) || data.stock_quantity < 0) {
    return json({ status: "fail", message: "stock_quantity must be a whole number of 0 or more" }, { status: 400 });
  }
  try {
    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: { stock_quantity: data.stock_quantity },
    });
    return json({ status: "success", data: updatedProduct });
  } catch (error) {
    console.error(`Error updating product with id ${productId}`, error);
    if (error instanceof PrismaClientKnownRequestError && error.code === "P2025") {
      return json({ status: "error", message: "Product not found" }, { status: 404 });
    }
    return json({ status: "error", message: "Something went wrong" }, { status: 500 });
  }
}
