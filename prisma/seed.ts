
import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { productImages } from "./product-images";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

type ProductRow = readonly [
  name: string,
  price: number,
  originalPrice: number,
  stock: number,
  unit: string
];

const catalog: {
  name: string;
  slug: string;
  description: string;
  products: readonly ProductRow[];
}[] = [
  {
    name: "Fruits",
    slug: "fruits",
    description: "Fresh fruits for everyday nutrition.",
    products: [
      ["Kashmiri Apples", 180, 220, 40, "1 kg"],
      ["Robusta Bananas", 50, 65, 60, "1 dozen"],
      ["Nagpur Oranges", 90, 120, 35, "1 kg"],
      ["Alphonso Mangoes", 250, 300, 25, "1 kg"],
      ["Green Grapes", 100, 130, 30, "500 g"],
      ["Pomegranate", 160, 190, 28, "1 kg"],
      ["Papaya", 55, 70, 20, "1 piece"],
      ["Pineapple", 75, 95, 22, "1 piece"],
      ["Watermelon", 40, 55, 25, "1 kg"],
      ["Muskmelon", 60, 80, 20, "1 piece"],
      ["Fresh Guava", 70, 90, 30, "1 kg"],
      ["Kiwi Fruit", 180, 220, 15, "3 pieces"],
      ["Green Pear", 140, 170, 18, "1 kg"],
      ["Sweet Lime", 85, 110, 25, "1 kg"],
      ["Fresh Strawberries", 160, 200, 12, "250 g"],
    ],
  },
  {
    name: "Vegetables",
    slug: "vegetables",
    description: "Fresh vegetables for daily cooking.",
    products: [
      ["Fresh Tomatoes", 35, 45, 50, "1 kg"],
      ["Farm Potatoes", 30, 40, 70, "1 kg"],
      ["Red Onions", 40, 50, 65, "1 kg"],
      ["Orange Carrots", 50, 65, 35, "1 kg"],
      ["Green Cucumber", 35, 45, 30, "500 g"],
      ["Fresh Spinach", 25, 35, 25, "1 bunch"],
      ["Cauliflower", 45, 60, 20, "1 piece"],
      ["Green Cabbage", 35, 45, 25, "1 piece"],
      ["Purple Brinjal", 40, 55, 25, "1 kg"],
      ["Green Capsicum", 65, 80, 22, "500 g"],
      ["Fresh Broccoli", 90, 120, 15, "500 g"],
      ["Red Beetroot", 45, 60, 25, "1 kg"],
      ["White Radish", 30, 40, 20, "500 g"],
      ["Green Peas", 80, 100, 30, "500 g"],
      ["Fresh Lady Finger", 45, 60, 28, "500 g"],
    ],
  },
  {
    name: "Dairy",
    slug: "dairy",
    description: "Milk and everyday dairy products.",
    products: [
      ["Full Cream Milk", 68, 75, 50, "1 L"],
      ["Fresh Curd", 40, 50, 35, "500 g"],
      ["Fresh Paneer", 95, 120, 25, "200 g"],
      ["Salted Butter", 58, 65, 30, "100 g"],
      ["Cheese Slices", 110, 130, 20, "200 g"],
      ["Pure Cow Ghee", 280, 320, 18, "500 ml"],
      ["Spiced Buttermilk", 25, 30, 40, "500 ml"],
      ["Greek Yogurt", 90, 110, 20, "400 g"],
      ["Fresh Cream", 65, 80, 15, "250 ml"],
      ["Milk Powder", 210, 250, 15, "500 g"],
    ],
  },
  {
    name: "Bakery",
    slug: "bakery",
    description: "Fresh bakery products and snacks.",
    products: [
      ["White Sandwich Bread", 40, 50, 30, "400 g"],
      ["Whole Wheat Bread", 50, 60, 25, "400 g"],
      ["Burger Buns", 35, 45, 20, "4 pieces"],
      ["Fresh Pav", 30, 40, 25, "6 pieces"],
      ["Butter Croissant", 55, 70, 15, "2 pieces"],
      ["Crispy Rusk", 60, 75, 20, "300 g"],
      ["Chocolate Cookies", 80, 100, 25, "250 g"],
      ["Vanilla Muffins", 90, 110, 15, "4 pieces"],
      ["Pizza Base", 45, 55, 20, "2 pieces"],
      ["Garlic Bread", 75, 95, 15, "200 g"],
    ],
  },
  {
    name: "Beverages",
    slug: "beverages",
    description: "Refreshing drinks and beverages.",
    products: [
      ["Orange Fruit Juice", 90, 110, 25, "1 L"],
      ["Apple Juice", 100, 120, 20, "1 L"],
      ["Mango Juice", 85, 100, 30, "1 L"],
      ["Tender Coconut Water", 45, 55, 25, "500 ml"],
      ["Green Tea", 140, 170, 20, "100 g"],
      ["Premium Black Tea", 180, 220, 18, "250 g"],
      ["Instant Coffee Powder", 160, 190, 22, "100 g"],
      ["Cold Coffee", 55, 70, 25, "200 ml"],
      ["Fresh Lemonade", 40, 50, 20, "500 ml"],
      ["Mineral Water", 20, 25, 50, "1 L"],
    ],
  },
  {
    name: "Snacks",
    slug: "snacks",
    description: "Snacks for everyday enjoyment.",
    products: [
      ["Classic Potato Chips", 30, 40, 40, "100 g"],
      ["Kerala Banana Chips", 65, 80, 25, "200 g"],
      ["Spicy Mixture", 55, 70, 25, "200 g"],
      ["Roasted Peanuts", 45, 55, 30, "200 g"],
      ["Premium Almonds", 220, 260, 20, "250 g"],
      ["Whole Cashews", 250, 290, 18, "250 g"],
      ["Roasted Makhana", 120, 150, 20, "100 g"],
      ["Butter Popcorn", 40, 50, 30, "100 g"],
      ["Crispy Khakhra", 75, 90, 20, "200 g"],
      ["Salted Biscuits", 35, 45, 35, "200 g"],
    ],
  },
  {
    name: "Groceries",
    slug: "groceries",
    description: "Essential groceries and cooking ingredients.",
    products: [
      ["Premium Basmati Rice", 180, 220, 40, "1 kg"],
      ["Sona Masoori Rice", 75, 90, 50, "1 kg"],
      ["Whole Wheat Flour", 55, 65, 45, "1 kg"],
      ["Toor Dal", 140, 165, 35, "1 kg"],
      ["Moong Dal", 125, 150, 30, "1 kg"],
      ["Chana Dal", 90, 110, 35, "1 kg"],
      ["Urad Dal", 130, 155, 25, "1 kg"],
      ["White Sugar", 45, 55, 60, "1 kg"],
      ["Iodized Salt", 25, 30, 50, "1 kg"],
      ["Turmeric Powder", 45, 55, 30, "100 g"],
      ["Red Chilli Powder", 55, 70, 25, "100 g"],
      ["Coriander Powder", 40, 50, 25, "100 g"],
      ["Sunflower Cooking Oil", 150, 180, 35, "1 L"],
      ["Mustard Seeds", 35, 45, 25, "100 g"],
      ["Flattened Rice Poha", 55, 65, 30, "500 g"],
    ],
  },
  {
    name: "Household Essentials",
    slug: "household-essentials",
    description: "Daily household cleaning and personal care essentials.",
    products: [
      ["Dishwashing Liquid", 110, 130, 25, "500 ml"],
      ["Detergent Powder", 120, 145, 30, "1 kg"],
      ["Fabric Softener", 95, 115, 20, "500 ml"],
      ["Floor Cleaner", 125, 150, 25, "1 L"],
      ["Toilet Cleaner", 90, 110, 25, "500 ml"],
      ["Liquid Handwash", 75, 90, 30, "250 ml"],
      ["Bathing Soap Pack", 110, 135, 35, "4 pieces"],
      ["Daily Use Shampoo", 140, 170, 25, "340 ml"],
      ["Fluoride Toothpaste", 95, 115, 30, "150 g"],
      ["Soft Toothbrush", 35, 45, 40, "1 piece"],
      ["Paper Towels", 80, 100, 20, "2 rolls"],
      ["Garbage Bags", 65, 80, 25, "30 pieces"],
      ["Kitchen Scrub Pads", 40, 50, 30, "3 pieces"],
      ["Aluminium Foil", 90, 110, 20, "9 m"],
      ["Facial Tissue Box", 75, 90, 25, "1 box"],
    ],
  },
];

function createSlug(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}


async function main() {
  let productNumber = 0;

  for (const categoryData of catalog) {
    const category = await prisma.category.upsert({
      where: { slug: categoryData.slug },
      update: {
        name: categoryData.name,
        description: categoryData.description,
      },
      create: {
        name: categoryData.name,
        slug: categoryData.slug,
        description: categoryData.description,
      },
    });

    for (const [name, price, originalPrice, stock, unit] of categoryData.products) {
      productNumber++;

      const slug = createSlug(name);
      const sku = `DM-${String(productNumber).padStart(3, "0")}`;

        const imageUrl = productImages[name];

  if (!imageUrl) {
    throw new Error(`Missing image mapping for ${name}`);
  }

      const productData = {
        name,
        slug,
        description: `${name} is a quality ${categoryData.name.toLowerCase()} product selected for everyday shopping.`,
        price,
        originalPrice,
        stock,
        unit,
        isActive: true,
        isFeatured: productNumber <= 8,
        category: {
          connect: { id: category.id },
        },
      };

      await prisma.product.upsert({
        where: { sku },

        update: {
          ...productData,
          images: {
            deleteMany: {},
            create: {
              url: imageUrl,
              altText: `${name} product image`,
              isPrimary: true,
              position: 0,
            },
          },
        },

        create: {
          ...productData,
          sku,
          images: {
            create: {
              url: imageUrl,
              altText: `${name} product image`,
              isPrimary: true,
              position: 0,
            },
          },
        },
      });
    }

    console.log(`Completed category: ${categoryData.name}`);
  }

  const totalProducts = await prisma.product.count();
  const totalCategories = await prisma.category.count();

  console.log("--------------------------------");
  console.log(`Products processed: ${productNumber}`);
  console.log(`Products in database: ${totalProducts}`);
  console.log(`Categories in database: ${totalCategories}`);
  console.log("--------------------------------");

  if (productNumber !== 100) {
    throw new Error(`Expected 100 products, but found ${productNumber} in seed data.`);
  }
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
