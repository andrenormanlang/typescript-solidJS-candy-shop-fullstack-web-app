import prisma, { withDatabase } from "../../../lib/prisma";
import { json } from "@solidjs/router";

export const GET = withDatabase(async (event) => {
  try {
    const products = await prisma.product.findMany();
    return json({ status: "success", data: products }, { status: 200 });
  } catch (error) {
    console.error("Error fetching products", error);
    return json({ status: "error", message: "Something went wrong" }, { status: 500 });
  }
});
