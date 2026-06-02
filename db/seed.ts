import { getDb } from "../api/queries/connection";
import { businesses, branches, businessUsers, categories, products, customers, orders, orderItems, suppliers, purchases, purchaseItems, timeClock } from "./schema";
import { eq } from "drizzle-orm";

async function seed() {
  const db = getDb();
  console.log("Checking existing data...");

  // Check if business exists
  const existingBusiness = await db.query.businesses.findFirst({
    where: eq(businesses.slug, "total-electro")
  });

  let businessId: number;
  if (existingBusiness) {
    businessId = existingBusiness.id;
    console.log("Business already exists with ID:", businessId);
  } else {
    const [{ id }] = await db.insert(businesses).values({
      uuid: "550e8400-e29b-41d4-a716-446655440001",
      name: "Total Electrodomesticos",
      slug: "total-electro-new",
      email: "info@totalelectro.com",
      phone: "809-555-0100",
      address: "Av. 27 de Febrero #123, Santo Domingo, DN",
      taxId: "101-00000-0",
      currency: "DOP",
      taxRate: "18.00",
      language: "es",
      themeColor: "#E87040",
      receiptHeader: "Total Electrodomesticos\nTel: 809-555-0100\nRNC: 101-00000-0",
      receiptFooter: "Gracias por su compra!\nTotal Electrodomesticos",
      isActive: true,
      subscriptionPlan: "pro",
    }).$returningId();
    businessId = id;
    console.log("Business created:", businessId);
  }

  // Check if categories exist
  const existingCategories = await db.query.categories.findMany({
    where: eq(categories.businessId, businessId)
  });

  let categoryIds: number[] = [];
  if (existingCategories.length > 0) {
    categoryIds = existingCategories.map(c => c.id);
    console.log(`Categories already exist: ${existingCategories.length}`);
  } else {
    const cats = [
      { businessId, name: "Refrigeracion", slug: "refrigeracion", icon: "Snowflake", color: "#3B82F6", sortOrder: 1 },
      { businessId, name: "Lavadoras", slug: "lavadoras", icon: "Droplets", color: "#06B6D4", sortOrder: 2 },
      { businessId, name: "Televisores", slug: "televisores", icon: "Tv", color: "#8B5CF6", sortOrder: 3 },
      { businessId, name: "Estufas", slug: "estufas", icon: "Flame", color: "#EF4444", sortOrder: 4 },
      { businessId, name: "Aires Acondicionados", slug: "aires", icon: "Wind", color: "#10B981", sortOrder: 5 },
      { businessId, name: "Hornos Microondas", slug: "microondas", icon: "Microwave", color: "#F59E0B", sortOrder: 6 },
      { businessId, name: "Muebles", slug: "muebles", icon: "Sofa", color: "#EC4899", sortOrder: 7 },
      { businessId, name: "Ventiladores", slug: "ventiladores", icon: "Fan", color: "#14B8A6", sortOrder: 8 },
      { businessId, name: "Planchas", slug: "planchas", icon: "Iron", color: "#F97316", sortOrder: 9 },
      { businessId, name: "Juegos de Cuarto", slug: "juegos-cuarto", icon: "Bed", color: "#6366F1", sortOrder: 10 },
    ];
    for (const c of cats) {
      const [{ id }] = await db.insert(categories).values(c).$returningId();
      categoryIds.push(id);
    }
  }

  // Check if products exist
  const existingProducts = await db.query.products.findMany({
    where: eq(products.businessId, businessId)
  });

  let productIds: number[] = [];
  if (existingProducts.length > 0) {
    productIds = existingProducts.map(p => p.id);
    console.log(`Products already exist: ${existingProducts.length}`);
  } else {
    const productData = [
      { businessId, categoryId: categoryIds[0], name: "Nevera Samsung 18 cu ft", sku: "NEV-SAM-18", barcode: "1234567890", description: "Nevera Samsung Counter Depth con tecnologia inverter", costPrice: "38000.00", salePrice: "45000.00", stockQuantity: 8, minStockLevel: 3, unit: "unidad", image: "/images/nevera_samsung_18.png" },
      { businessId, categoryId: categoryIds[0], name: "Nevera LG 21 cu ft", sku: "NEV-LG-21", barcode: "1234567891", description: "Nevera LG French Door con dispensador de agua", costPrice: "42000.00", salePrice: "52000.00", stockQuantity: 5, minStockLevel: 3, unit: "unidad", image: "/images/nevera_lg_21.png" },
      { businessId, categoryId: categoryIds[0], name: "Congelador Frigidaire 7 cu ft", sku: "CON-FRI-7", barcode: "1234567892", description: "Congelador horizontal Frigidaire", costPrice: "15000.00", salePrice: "18500.00", stockQuantity: 12, minStockLevel: 5, unit: "unidad", image: "/images/1_Frigidaire_7_0_Cu_ft_White_Chest.png" },
      { businessId, categoryId: categoryIds[1], name: "Lavadora Samsung 17kg", sku: "LAV-SAM-17", barcode: "1234567893", description: "Lavadora Samsung carga superior 17kg", costPrice: "22000.00", salePrice: "27500.00", stockQuantity: 6, minStockLevel: 3, unit: "unidad", image: "/images/2_17kg_Top_Loader_Smart_Inverter_Black.png" },
      { businessId, categoryId: categoryIds[1], name: "Secadora LG 20kg", sku: "SEC-LG-20", barcode: "1234567894", description: "Secadora LG a gas 20kg", costPrice: "28000.00", salePrice: "34000.00", stockQuantity: 4, minStockLevel: 2, unit: "unidad", image: "/images/secadora_lg.png" },
      { businessId, categoryId: categoryIds[2], name: "TV Samsung 65 pulg 4K Smart", sku: "TV-SAM-65", barcode: "1234567895", description: "Samsung 65 pulgadas 4K UHD Smart TV", costPrice: "32000.00", salePrice: "38500.00", stockQuantity: 7, minStockLevel: 3, unit: "unidad", image: "/images/2_65_inch_Class_LG_OLED_evo_AI_C5_4K.png" },
      { businessId, categoryId: categoryIds[2], name: "TV LG 55 pulg OLED 4K", sku: "TV-LG-55", barcode: "1234567896", description: "LG OLED 55 pulgadas 4K Smart TV", costPrice: "48000.00", salePrice: "58000.00", stockQuantity: 3, minStockLevel: 2, unit: "unidad", image: "/images/3_55_Inch_Smart_TV_4K_Ultra_HD_Flat.png" },
      { businessId, categoryId: categoryIds[3], name: "Estufa Mabe 4 Quemadores", sku: "EST-MAB-4Q", barcode: "1234567897", description: "Estufa Mabe acero inoxidable 4 quemadores", costPrice: "18000.00", salePrice: "22500.00", stockQuantity: 10, minStockLevel: 4, unit: "unidad", image: "/images/4_Stainless_Steel_Gas_Range_4_Burner.png" },
      { businessId, categoryId: categoryIds[3], name: "Estufa de Gas 4 Burner", sku: "EST-GAS-4B", barcode: "1234567898", description: "Estufa de gas con horno", costPrice: "15500.00", salePrice: "19500.00", stockQuantity: 8, minStockLevel: 4, unit: "unidad", image: "/images/9_4_BURNER_GAS_STOVE_WITH_CABINET_18702500.png" },
      { businessId, categoryId: categoryIds[4], name: "Aire Acondicionado 12000 BTU", sku: "AA-12K-INV", barcode: "1234567899", description: "Aire acondicionado inverter 12000 BTU", costPrice: "18000.00", salePrice: "22000.00", stockQuantity: 6, minStockLevel: 3, unit: "unidad", image: "/images/6_Windy_12000BTU_Inverter_Split_Unit.png" },
      { businessId, categoryId: categoryIds[4], name: "Aire Acondicionado 18000 BTU", sku: "AA-18K-INV", barcode: "1234567900", description: "Aire acondicionado inverter 18000 BTU", costPrice: "25000.00", salePrice: "30500.00", stockQuantity: 4, minStockLevel: 2, unit: "unidad", image: "/images/8_12000_BTU_18000_BTU_Heating_Air_Conditioning.png" },
      { businessId, categoryId: categoryIds[5], name: "Microondas Sharp 1.2 cu ft", sku: "MIC-SHP-12", barcode: "1234567901", description: "Microondas Sharp built-in 1.2 pies cubicos", costPrice: "8500.00", salePrice: "10500.00", stockQuantity: 15, minStockLevel: 5, unit: "unidad", image: "/images/10_Sharp_24_in_1_2_cu_ft_Built_In_Microwave.png" },
      { businessId, categoryId: categoryIds[5], name: "Horno Oster", sku: "HORN-OST-1", barcode: "1234567902", description: "Horno electrico Oster", costPrice: "4500.00", salePrice: "5500.00", stockQuantity: 20, minStockLevel: 8, unit: "unidad", image: "/images/horno_oster.png" },
      { businessId, categoryId: categoryIds[6], name: "Sofa 3 Plazas Bella Grey", sku: "SOF-BEL-3P", barcode: "1234567903", description: "Sofa moderno 3 plazas color gris", costPrice: "28000.00", salePrice: "35000.00", stockQuantity: 3, minStockLevel: 2, unit: "unidad", image: "/images/5_Bella_Grey_3_Seater_Sofa_Diiiz_Hom.png" },
      { businessId, categoryId: categoryIds[6], name: "Juego de Comedor 6 Sillas", sku: "COM-ADO-6S", barcode: "1234567904", description: "Mesa de comedor con 6 sillas", costPrice: "32000.00", salePrice: "39500.00", stockQuantity: 2, minStockLevel: 2, unit: "set", image: "/images/10_Buy_Adolph_6_Seater_Dining_Table.png" },
      { businessId, categoryId: categoryIds[7], name: "Ventilador de Pared 18 pulg", sku: "VEN-18", barcode: "1234567905", description: "Ventilador de pared 18 pulgadas oscilante", costPrice: "2500.00", salePrice: "3200.00", stockQuantity: 25, minStockLevel: 10, unit: "unidad", image: "/images/ventilador_pared.png" },
      { businessId, categoryId: categoryIds[7], name: "Ventilador Pedestal 18 pulg", sku: "VEN-PED-18", barcode: "1234567906", description: "Ventilador de pedestal 18 pulgadas", costPrice: "3200.00", salePrice: "4000.00", stockQuantity: 18, minStockLevel: 8, unit: "unidad", image: "/images/9_18_Oscillating_Pedestal_Fan_with.png" },
      { businessId, categoryId: categoryIds[8], name: "Plancha a Vapor", sku: "PLAN-VAP-1", barcode: "1234567907", description: "Plancha a vapor 2200W", costPrice: "1200.00", salePrice: "1550.00", stockQuantity: 30, minStockLevel: 12, unit: "unidad", image: "/images/plancha_vapor.png" },
      { businessId, categoryId: categoryIds[9], name: "Juego de Cuarto King", sku: "JC-KING-1", barcode: "1234567908", description: "Juego de cuarto King size - cama, mesas, comoda", costPrice: "55000.00", salePrice: "68000.00", stockQuantity: 2, minStockLevel: 1, unit: "set", image: "/images/juego_cuarto_king.png" },
      { businessId, categoryId: categoryIds[9], name: "Mesa de Centro Madera", sku: "MES-CEN-1", barcode: "1234567909", description: "Mesa de centro en madera", costPrice: "8000.00", salePrice: "10000.00", stockQuantity: 6, minStockLevel: 3, unit: "unidad", image: "/images/mesa_centro.png" },
      { businessId, categoryId: categoryIds[6], name: "Silla de Oficina", sku: "SIL-OFC-1", barcode: "1234567910", description: "Silla de oficina ergonomica", costPrice: "6500.00", salePrice: "8200.00", stockQuantity: 10, minStockLevel: 5, unit: "unidad", image: "/images/silla_oficina.png" },
      { businessId, categoryId: categoryIds[2], name: "Soundbar Hisense 2.1CH", sku: "SND-HIS-21", barcode: "1234567911", description: "Barra de sonido Hisense con subwoofer inalambrico", costPrice: "6500.00", salePrice: "8000.00", stockQuantity: 12, minStockLevel: 5, unit: "unidad", image: "/images/4_Hisense_2_1CH_Soundbar_with_Wireless.png" },
      { businessId, categoryId: categoryIds[1], name: "Lavadora Defy 17kg Silver", sku: "LAV-DEF-17", barcode: "1234567912", description: "Lavadora Defy 17kg carga superior color plata", costPrice: "19500.00", salePrice: "24000.00", stockQuantity: 5, minStockLevel: 3, unit: "unidad", image: "/images/5_DEFY_DTL153_SILVER_17KG_TOP_LOADER.png" },
      { businessId, categoryId: categoryIds[0], name: "Nevera Mabe 14 cu ft", sku: "NEV-MAB-14", barcode: "1234567913", description: "Nevera Mabe 14 pies cubicos", costPrice: "25000.00", salePrice: "31000.00", stockQuantity: 6, minStockLevel: 3, unit: "unidad", image: "/images/nevera_mabe_14.png" },
    ];
    for (const p of productData) {
      const [{ id }] = await db.insert(products).values(p).$returningId();
      productIds.push(id);
    }
  }

  // Seed customers if none exist
  const existingCustomers = await db.query.customers.findMany({
    where: eq(customers.businessId, businessId)
  });

  let customerIds: number[] = [];
  if (existingCustomers.length > 0) {
    customerIds = existingCustomers.map(c => c.id);
    console.log(`Customers already exist: ${existingCustomers.length}`);
  } else {
    const customerData = [
      { businessId, name: "Pedro Martinez", email: "pedro@gmail.com", phone: "809-555-1001", address: "Calle A #10, Gazcue", city: "Santo Domingo", idNumber: "001-0000001-0", loyaltyPoints: 150 },
      { businessId, name: "Carmen Rodriguez", email: "carmen@hotmail.com", phone: "809-555-1002", address: "Av. Winston Churchill #45", city: "Santo Domingo", idNumber: "001-0000002-1", loyaltyPoints: 320 },
      { businessId, name: "Luis Hernandez", email: "luis@gmail.com", phone: "809-555-1003", address: "Calle El Conde #22", city: "Santo Domingo", idNumber: "001-0000003-2", creditLimit: "50000.00" },
      { businessId, name: "Isabel Garcia", email: "isabel@yahoo.com", phone: "809-555-1004", address: "Av. Tiradentes #89", city: "Santo Domingo", idNumber: "001-0000004-3", loyaltyPoints: 75 },
      { businessId, name: "Roberto Santos", email: "roberto@gmail.com", phone: "809-555-1005", address: "Calle Las Palmas #5", city: "Santiago", idNumber: "001-0000005-4" },
      { businessId, name: "Diana Lopez", email: "diana@hotmail.com", phone: "809-555-1006", address: "Av. Venezuela #33", city: "Santo Domingo", idNumber: "001-0000006-5", loyaltyPoints: 210 },
      { businessId, name: "Miguel Torres", email: "miguel@gmail.com", phone: "809-555-1007", address: "Calle Jose Reyes #17", city: "Santo Domingo", idNumber: "001-0000007-6" },
      { businessId, name: "Laura Castillo", email: "laura@yahoo.com", phone: "809-555-1008", address: "Av. Independencia #100", city: "Santo Domingo", idNumber: "001-0000008-7", creditLimit: "30000.00" },
    ];
    for (const c of customerData) {
      const [{ id }] = await db.insert(customers).values(c).$returningId();
      customerIds.push(id);
    }
  }

  // Seed suppliers if none exist
  const existingSuppliers = await db.query.suppliers.findMany({
    where: eq(suppliers.businessId, businessId)
  });

  if (existingSuppliers.length === 0) {
    const supplierData = [
      { businessId, name: "Samsung Caribbean", contactName: "Jose Martinez", email: "ventas@samsungcarib.com", phone: "809-555-2001", address: "Zona Industrial, Santo Domingo", taxId: "101-20001-1", paymentTerms: "Net 30", isActive: true },
      { businessId, name: "LG Electronics RD", contactName: "Ana Perez", email: "info@lgdr.com", phone: "809-555-2002", address: "Av. John F. Kennedy, Santo Domingo", taxId: "101-20002-2", paymentTerms: "Net 30", isActive: true },
      { businessId, name: "Mabe Dominicana", contactName: "Carlos Ruiz", email: "ventas@mabe.com.do", phone: "809-555-2003", address: "Autopista Duarte KM 8", taxId: "101-20003-3", paymentTerms: "Net 45", isActive: true },
      { businessId, name: "Distribuidora Garcia", contactName: "Maria Garcia", email: "info@distribgarcia.com", phone: "809-555-2004", address: "Calle del Sol, Santiago", taxId: "101-20004-4", paymentTerms: "Contado", isActive: true },
      { businessId, name: "Importadora Hernandez", contactName: "Pedro Hernandez", email: "ventas@importh.com", phone: "809-555-2005", address: "Zona Libre de Caucedo", taxId: "101-20005-5", paymentTerms: "Net 60", isActive: true },
    ];
    for (const s of supplierData) {
      await db.insert(suppliers).values(s);
    }
    console.log("Suppliers seeded");
  } else {
    console.log(`Suppliers already exist: ${existingSuppliers.length}`);
  }

  // Seed business users if none exist
  const existingUsers = await db.query.businessUsers.findMany({
    where: eq(businessUsers.businessId, businessId)
  });

  if (existingUsers.length === 0) {
    const users = [
      { businessId, name: "Admin Principal", email: "admin@totalelectro.com", pin: "1234", role: "admin" as const, isActive: true },
      { businessId, name: "Maria Garcia", email: "maria@totalelectro.com", pin: "1111", role: "manager" as const, isActive: true, salary: "45000.00" },
      { businessId, name: "Juan Perez", email: "juan@totalelectro.com", pin: "2222", role: "cashier" as const, isActive: true, hourlyRate: "150.00" },
      { businessId, name: "Ana Martinez", email: "ana@totalelectro.com", pin: "3333", role: "cashier" as const, isActive: true, hourlyRate: "150.00" },
      { businessId, name: "Carlos Lopez", email: "carlos@totalelectro.com", pin: "4444", role: "employee" as const, isActive: true, hourlyRate: "120.00" },
      { businessId, name: "Sofia Ramirez", email: "sofia@totalelectro.com", pin: "5555", role: "employee" as const, isActive: true, hourlyRate: "120.00", commissionRate: "2.00" },
    ];
    for (const u of users) {
      await db.insert(businessUsers).values(u);
    }
    console.log("Users seeded");
  } else {
    console.log(`Users already exist: ${existingUsers.length}`);
  }

  // Seed branches if none exist
  const existingBranches = await db.query.branches.findMany({
    where: eq(branches.businessId, businessId)
  });

  if (existingBranches.length === 0) {
    await db.insert(branches).values([
      { businessId, name: "Sucursal Principal", address: "Av. 27 de Febrero #123, Santo Domingo", phone: "809-555-0100", isMain: true, isActive: true },
      { businessId, name: "Sucursal Santiago", address: "Calle del Sol #45, Santiago", phone: "809-555-0200", isMain: false, isActive: true },
    ]);
    console.log("Branches seeded");
  } else {
    console.log(`Branches already exist: ${existingBranches.length}`);
  }

  // Seed orders if none exist
  const existingOrders = await db.query.orders.findMany({
    where: eq(orders.businessId, businessId)
  });

  if (existingOrders.length === 0 && productIds.length > 0 && customerIds.length > 0) {
    const orderData = [
      { businessId, branchId: 1, customerId: customerIds[0], userId: 3, orderNumber: "ORD-20250601-001", status: "completed" as const, paymentStatus: "paid" as const, paymentMethod: "cash" as const, subtotal: "45000.00", taxAmount: "8100.00", total: "53100.00", paidAmount: "53100.00" },
      { businessId, branchId: 1, customerId: customerIds[1], userId: 3, orderNumber: "ORD-20250601-002", status: "completed" as const, paymentStatus: "paid" as const, paymentMethod: "card" as const, subtotal: "52000.00", taxAmount: "9360.00", total: "61360.00", paidAmount: "61360.00" },
      { businessId, branchId: 1, customerId: customerIds[2], userId: 4, orderNumber: "ORD-20250601-003", status: "completed" as const, paymentStatus: "paid" as const, paymentMethod: "cash" as const, subtotal: "22500.00", taxAmount: "4050.00", total: "26550.00", paidAmount: "26550.00" },
      { businessId, branchId: 1, customerId: customerIds[3], userId: 3, orderNumber: "ORD-20250602-001", status: "completed" as const, paymentStatus: "paid" as const, paymentMethod: "digital" as const, subtotal: "38500.00", taxAmount: "6930.00", total: "45430.00", paidAmount: "45430.00" },
      { businessId, branchId: 1, customerId: customerIds[0], userId: 4, orderNumber: "ORD-20250602-002", status: "completed" as const, paymentStatus: "paid" as const, paymentMethod: "cash" as const, subtotal: "18500.00", taxAmount: "3330.00", total: "21830.00", paidAmount: "21830.00" },
      { businessId, branchId: 1, customerId: customerIds[4], userId: 3, orderNumber: "ORD-20250603-001", status: "completed" as const, paymentStatus: "paid" as const, paymentMethod: "card" as const, subtotal: "35000.00", taxAmount: "6300.00", total: "41300.00", paidAmount: "41300.00" },
      { businessId, branchId: 1, customerId: customerIds[5], userId: 3, orderNumber: "ORD-20250603-002", status: "completed" as const, paymentStatus: "paid" as const, paymentMethod: "cash" as const, subtotal: "22000.00", taxAmount: "3960.00", total: "25960.00", paidAmount: "25960.00" },
      { businessId, branchId: 1, customerId: customerIds[2], userId: 4, orderNumber: "ORD-20250604-001", status: "completed" as const, paymentStatus: "paid" as const, paymentMethod: "cash" as const, subtotal: "27500.00", taxAmount: "4950.00", total: "32450.00", paidAmount: "32450.00" },
      { businessId, branchId: 1, customerId: customerIds[6], userId: 3, orderNumber: "ORD-20250604-002", status: "completed" as const, paymentStatus: "paid" as const, paymentMethod: "digital" as const, subtotal: "10500.00", taxAmount: "1890.00", total: "12390.00", paidAmount: "12390.00" },
      { businessId, branchId: 1, customerId: customerIds[1], userId: 4, orderNumber: "ORD-20250605-001", status: "completed" as const, paymentStatus: "paid" as const, paymentMethod: "card" as const, subtotal: "58000.00", taxAmount: "10440.00", total: "68440.00", paidAmount: "68440.00" },
      { businessId, branchId: 1, customerId: customerIds[7], userId: 3, orderNumber: "ORD-20250605-002", status: "completed" as const, paymentStatus: "partial" as const, paymentMethod: "cash" as const, subtotal: "68000.00", taxAmount: "12240.00", total: "80240.00", paidAmount: "30000.00", isInstallment: true, installmentPlan: "monthly" as const, installmentMonths: 3 },
      { businessId, branchId: 1, customerId: customerIds[3], userId: 3, orderNumber: "ORD-20250606-001", status: "completed" as const, paymentStatus: "paid" as const, paymentMethod: "cash" as const, subtotal: "15500.00", taxAmount: "2790.00", total: "18290.00", paidAmount: "18290.00" },
      { businessId, branchId: 1, customerId: customerIds[5], userId: 4, orderNumber: "ORD-20250606-002", status: "completed" as const, paymentStatus: "paid" as const, paymentMethod: "card" as const, subtotal: "34000.00", taxAmount: "6120.00", total: "40120.00", paidAmount: "40120.00" },
      { businessId, branchId: 1, customerId: customerIds[0], userId: 3, orderNumber: "ORD-20250607-001", status: "processing" as const, paymentStatus: "paid" as const, paymentMethod: "cash" as const, subtotal: "31000.00", taxAmount: "5580.00", total: "36580.00", paidAmount: "36580.00" },
      { businessId, branchId: 1, customerId: customerIds[4], userId: 4, orderNumber: "ORD-20250607-002", status: "pending" as const, paymentStatus: "pending" as const, paymentMethod: "cash" as const, subtotal: "22000.00", taxAmount: "3960.00", total: "25960.00", paidAmount: "0.00" },
    ];

    for (let i = 0; i < orderData.length; i++) {
      const o = orderData[i];
      const dateOffset = Math.floor(i / 2);
      const orderDate = new Date();
      orderDate.setDate(orderDate.getDate() - (6 - dateOffset));
      orderDate.setHours(9 + (i % 5), 0, 0, 0);

      const [{ id: orderId }] = await db.insert(orders).values({
        ...o,
        createdAt: orderDate,
        updatedAt: orderDate,
      }).$returningId();

      const items: any[] = [];
      if (i === 0) items.push({ orderId, productId: productIds[0], productName: "Nevera Samsung 18 cu ft", sku: "NEV-SAM-18", quantity: 1, unitPrice: "45000.00", totalPrice: "45000.00" });
      else if (i === 1) items.push({ orderId, productId: productIds[1], productName: "Nevera LG 21 cu ft", sku: "NEV-LG-21", quantity: 1, unitPrice: "52000.00", totalPrice: "52000.00" });
      else if (i === 2) items.push({ orderId, productId: productIds[7], productName: "Estufa Mabe 4 Quemadores", sku: "EST-MAB-4Q", quantity: 1, unitPrice: "22500.00", totalPrice: "22500.00" });
      else if (i === 3) items.push({ orderId, productId: productIds[5], productName: "TV Samsung 65 pulg 4K Smart", sku: "TV-SAM-65", quantity: 1, unitPrice: "38500.00", totalPrice: "38500.00" });
      else if (i === 4) items.push({ orderId, productId: productIds[2], productName: "Congelador Frigidaire 7 cu ft", sku: "CON-FRI-7", quantity: 1, unitPrice: "18500.00", totalPrice: "18500.00" });
      else if (i === 5) items.push({ orderId, productId: productIds[13], productName: "Sofa 3 Plazas Bella Grey", sku: "SOF-BEL-3P", quantity: 1, unitPrice: "35000.00", totalPrice: "35000.00" });
      else if (i === 6) items.push({ orderId, productId: productIds[9], productName: "Aire Acondicionado 12000 BTU", sku: "AA-12K-INV", quantity: 1, unitPrice: "22000.00", totalPrice: "22000.00" });
      else if (i === 7) items.push({ orderId, productId: productIds[3], productName: "Lavadora Samsung 17kg", sku: "LAV-SAM-17", quantity: 1, unitPrice: "27500.00", totalPrice: "27500.00" });
      else if (i === 8) items.push({ orderId, productId: productIds[11], productName: "Microondas Sharp 1.2 cu ft", sku: "MIC-SHP-12", quantity: 1, unitPrice: "10500.00", totalPrice: "10500.00" });
      else if (i === 9) items.push({ orderId, productId: productIds[6], productName: "TV LG 55 pulg OLED 4K", sku: "TV-LG-55", quantity: 1, unitPrice: "58000.00", totalPrice: "58000.00" });
      else if (i === 10) items.push({ orderId, productId: productIds[18], productName: "Juego de Cuarto King", sku: "JC-KING-1", quantity: 1, unitPrice: "68000.00", totalPrice: "68000.00" });
      else if (i === 11) items.push({ orderId, productId: productIds[17], productName: "Plancha a Vapor", sku: "PLAN-VAP-1", quantity: 2, unitPrice: "1550.00", totalPrice: "3100.00" }, { orderId, productId: productIds[11], productName: "Microondas Sharp 1.2 cu ft", sku: "MIC-SHP-12", quantity: 1, unitPrice: "10500.00", totalPrice: "10500.00" });
      else if (i === 12) items.push({ orderId, productId: productIds[4], productName: "Secadora LG 20kg", sku: "SEC-LG-20", quantity: 1, unitPrice: "34000.00", totalPrice: "34000.00" });
      else if (i === 13) items.push({ orderId, productId: productIds[1], productName: "Nevera LG 21 cu ft", sku: "NEV-LG-21", quantity: 1, unitPrice: "52000.00", totalPrice: "52000.00" });
      else if (i === 14) items.push({ orderId, productId: productIds[8], productName: "Estufa de Gas 4 Burner", sku: "EST-GAS-4B", quantity: 1, unitPrice: "19500.00", totalPrice: "19500.00" });

      for (const item of items) {
        await db.insert(orderItems).values(item);
      }
    }
    console.log(`Orders seeded: ${orderData.length}`);
  } else {
    console.log(`Orders already exist: ${existingOrders.length}`);
  }

  console.log("\nSeed complete!");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed error:", err);
  process.exit(1);
});
