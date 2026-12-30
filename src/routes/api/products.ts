import prisma, { withDatabase } from "../../lib/prisma";
import { json } from "@solidjs/router";

// Get all products
export const GET = withDatabase(async (event) => {
  try {
    const products = await prisma.product.findMany();
    return json({ status: "success", data: products });
  } catch (error) {
    console.error("Error fetching products", error);
    return json({ status: "error", message: "Something went wrong" }, { status: 500 });
  }
});
