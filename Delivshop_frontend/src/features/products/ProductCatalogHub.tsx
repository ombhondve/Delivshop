import React, { useState, useEffect, useMemo } from 'react';
import {
  Package,
  Layers,
  Tag,
  DollarSign,
  Barcode,
  Search,
  Filter,
  Plus,
  RefreshCw,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronRight,
  Download,
  Printer,
  SlidersHorizontal,
  ArrowUpDown,
  Building2,
  Calendar,
  Sparkles,
  Info,
  ShieldAlert,
  Percent,
  Check,
  X,
  FileSpreadsheet,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export type ProductHubTab = 'catalog' | 'taxonomy' | 'pricing' | 'barcodes';

export interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  attributeType: string; // e.g. "Size", "Fat Grade", "Pack Type"
  attributeValue: string; // e.g. "500ml", "Standardized 4.5%", "Tetra Pack"
  barcode: string;
  price: number;
  purchaseCost: number;
  stockPhysical: number;
  stockReserved: number;
  stockAvailable: number;
  isActive: boolean;
}

export interface MasterProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  brand: string;
  imageUrl?: string;
  baseUnit: string;
  purchaseCost: number;
  sellingPrice: number;
  mrp: number;
  hsnCode: string;
  taxRate: number; // e.g. 5, 12, 18
  moq: number; // Minimum Order Quantity
  reorderPoint: number;
  safetyStock: number;
  physicalStock: number;
  reservedStock: number;
  availableStock: number; // physical - reserved (BR-01)
  status: 'ACTIVE' | 'INACTIVE';
  variants: ProductVariant[];
  shelfLifeDays?: number;
  storageTemp?: string;
  createdAt: string;
  hasOrderHistory: boolean; // For deletion guard
}

export interface ProductCategoryItem {
  id: string;
  name: string;
  code: string;
  description: string;
  icon: string;
  hsnDefault: string;
  taxRateDefault: number;
  productCount: number;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface ManufacturerBrand {
  id: string;
  name: string;
  code: string;
  originCity: string;
  contactPerson: string;
  contactPhone: string;
  productCount: number;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface TierPriceRule {
  id: string;
  tierName: string;
  customerSegment: string;
  marginPercent: number;
  discountOffBase: number;
  creditDaysAllowed: number;
  minOrderValue: number;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface VolumeDiscountRule {
  id: string;
  productCategory: string;
  minVolumeQuantity: number;
  discountPercent: number;
  validUntil: string;
  notes: string;
}

export interface PriceAuditLog {
  id: string;
  sku: string;
  productName: string;
  oldPrice: number;
  newPrice: number;
  effectiveDate: string;
  changedBy: string;
  reason: string;
}

// Initial Mock Master Products for Dairy / Product Distribution
const INITIAL_PRODUCTS: MasterProduct[] = [
  {
    id: 'prod-001',
    sku: 'SKU-MILK-TM500',
    name: 'Amul Taaza Toned Milk (500ml)',
    category: 'Fresh Milk',
    brand: 'Amul',
    baseUnit: 'Pouch (500ml)',
    purchaseCost: 24.5,
    sellingPrice: 27.0,
    mrp: 28.0,
    hsnCode: '04012000',
    taxRate: 5,
    moq: 24, // 1 crate = 24 pouches
    reorderPoint: 400,
    safetyStock: 150,
    physicalStock: 1250,
    reservedStock: 320,
    availableStock: 930, // 1250 - 320 (BR-01)
    status: 'ACTIVE',
    shelfLifeDays: 2,
    storageTemp: '2°C - 4°C Cold Chain',
    createdAt: '2026-01-10',
    hasOrderHistory: true,
    variants: [
      {
        id: 'var-001-a',
        sku: 'SKU-MILK-TM500-PCH',
        name: '500ml Poly Pouch',
        attributeType: 'Packaging',
        attributeValue: 'Poly Pouch 500ml',
        barcode: '8901262010014',
        price: 27.0,
        purchaseCost: 24.5,
        stockPhysical: 1250,
        stockReserved: 320,
        stockAvailable: 930,
        isActive: true,
      },
      {
        id: 'var-001-b',
        sku: 'SKU-MILK-TM1000-TTR',
        name: '1000ml Aseptic Tetra Pack',
        attributeType: 'Packaging',
        attributeValue: 'Tetra 1000ml',
        barcode: '8901262010021',
        price: 54.0,
        purchaseCost: 48.0,
        stockPhysical: 420,
        stockReserved: 60,
        stockAvailable: 360,
        isActive: true,
      },
    ],
  },
  {
    id: 'prod-002',
    sku: 'SKU-MILK-FCM500',
    name: 'Gowardhan Gold Full Cream Milk (500ml)',
    category: 'Fresh Milk',
    brand: 'Gowardhan',
    baseUnit: 'Pouch (500ml)',
    purchaseCost: 31.0,
    sellingPrice: 34.0,
    mrp: 35.0,
    hsnCode: '04012000',
    taxRate: 5,
    moq: 24,
    reorderPoint: 350,
    safetyStock: 100,
    physicalStock: 820,
    reservedStock: 280,
    availableStock: 540,
    status: 'ACTIVE',
    shelfLifeDays: 2,
    storageTemp: '2°C - 4°C Cold Chain',
    createdAt: '2026-01-15',
    hasOrderHistory: true,
    variants: [
      {
        id: 'var-002-a',
        sku: 'SKU-MILK-FCM500',
        name: '500ml Pouch (6% Fat)',
        attributeType: 'Fat Content',
        attributeValue: '6.0% Fat / 9.0% SNF',
        barcode: '8906007281012',
        price: 34.0,
        purchaseCost: 31.0,
        stockPhysical: 820,
        stockReserved: 280,
        stockAvailable: 540,
        isActive: true,
      },
    ],
  },
  {
    id: 'prod-003',
    sku: 'SKU-PAN-MAL200',
    name: 'Nandini Malai Fresh Paneer (200g)',
    category: 'Paneer & Curd',
    brand: 'Nandini',
    baseUnit: 'Pack (200g)',
    purchaseCost: 78.0,
    sellingPrice: 92.0,
    mrp: 98.0,
    hsnCode: '04061000',
    taxRate: 5,
    moq: 10,
    reorderPoint: 150,
    safetyStock: 50,
    physicalStock: 95,
    reservedStock: 45,
    availableStock: 50, // Low stock alert!
    status: 'ACTIVE',
    shelfLifeDays: 15,
    storageTemp: '-2°C - 4°C Cold Chain',
    createdAt: '2026-02-01',
    hasOrderHistory: true,
    variants: [
      {
        id: 'var-003-a',
        sku: 'SKU-PAN-MAL200',
        name: '200g Vacuum Block',
        attributeType: 'Weight',
        attributeValue: '200 grams',
        barcode: '8901262010892',
        price: 92.0,
        purchaseCost: 78.0,
        stockPhysical: 95,
        stockReserved: 45,
        stockAvailable: 50,
        isActive: true,
      },
      {
        id: 'var-003-b',
        sku: 'SKU-PAN-MAL1KG',
        name: '1kg Bulk HoReCa Slab',
        attributeType: 'Weight',
        attributeValue: '1 Kilogram',
        barcode: '8901262010899',
        price: 430.0,
        purchaseCost: 375.0,
        stockPhysical: 30,
        stockReserved: 12,
        stockAvailable: 18,
        isActive: true,
      },
    ],
  },
  {
    id: 'prod-004',
    sku: 'SKU-GHEE-CW1000',
    name: 'Mother Dairy Pure Cow Ghee (1L Tin)',
    category: 'Ghee & Butter',
    brand: 'Mother Dairy',
    baseUnit: 'Tin (1 Liter)',
    purchaseCost: 560.0,
    sellingPrice: 625.0,
    mrp: 660.0,
    hsnCode: '04059020',
    taxRate: 12,
    moq: 6,
    reorderPoint: 80,
    safetyStock: 30,
    physicalStock: 190,
    reservedStock: 25,
    availableStock: 165,
    status: 'ACTIVE',
    shelfLifeDays: 270,
    storageTemp: 'Ambient Room Temp',
    createdAt: '2026-02-12',
    hasOrderHistory: true,
    variants: [],
  },
  {
    id: 'prod-005',
    sku: 'SKU-BUTR-SAL500',
    name: 'Amul Pasteurised Butter (500g)',
    category: 'Ghee & Butter',
    brand: 'Amul',
    baseUnit: 'Carton (500g)',
    purchaseCost: 242.0,
    sellingPrice: 268.0,
    mrp: 275.0,
    hsnCode: '04051000',
    taxRate: 12,
    moq: 12,
    reorderPoint: 120,
    safetyStock: 40,
    physicalStock: 210,
    reservedStock: 35,
    availableStock: 175,
    status: 'ACTIVE',
    shelfLifeDays: 180,
    storageTemp: '0°C - 4°C Refrigerated',
    createdAt: '2026-02-20',
    hasOrderHistory: true,
    variants: [],
  },
  {
    id: 'prod-006',
    sku: 'SKU-CRD-CUP200',
    name: 'Warana Set Dahi / Curd (200g Cup)',
    category: 'Paneer & Curd',
    brand: 'Warana',
    baseUnit: 'Cup (200g)',
    purchaseCost: 18.0,
    sellingPrice: 22.0,
    mrp: 24.0,
    hsnCode: '04031000',
    taxRate: 5,
    moq: 30,
    reorderPoint: 200,
    safetyStock: 60,
    physicalStock: 0,
    reservedStock: 0,
    availableStock: 0, // Stockout
    status: 'ACTIVE',
    shelfLifeDays: 8,
    storageTemp: '2°C - 4°C Cold Chain',
    createdAt: '2026-03-01',
    hasOrderHistory: false, // Can be soft deleted
    variants: [],
  },
];

const INITIAL_CATEGORIES: ProductCategoryItem[] = [
  {
    id: 'cat-01',
    name: 'Fresh Milk',
    code: 'CAT-MILK',
    description: 'Pasteurized, Toned, Double Toned, Cow, and Full Cream pouch & tetra milks',
    icon: '🥛',
    hsnDefault: '04012000',
    taxRateDefault: 5,
    productCount: 18,
    status: 'ACTIVE',
  },
  {
    id: 'cat-02',
    name: 'Paneer & Curd',
    code: 'CAT-PAN-CURD',
    description: 'Fresh malai paneer, probiotic dahi cups, sweet curd, and bulk blocks',
    icon: '🧀',
    hsnDefault: '04061000',
    taxRateDefault: 5,
    productCount: 14,
    status: 'ACTIVE',
  },
  {
    id: 'cat-03',
    name: 'Ghee & Butter',
    code: 'CAT-GHEE-BTR',
    description: 'Cow ghee, salted butter, table butter tubs, unsalted cooking butter',
    icon: '🧈',
    hsnDefault: '04051000',
    taxRateDefault: 12,
    productCount: 11,
    status: 'ACTIVE',
  },
  {
    id: 'cat-04',
    name: 'Beverages & Buttermilk',
    code: 'CAT-BEV-CHAAS',
    description: 'Masala chaas, lassi pet bottles, flavored milk cans',
    icon: '🧃',
    hsnDefault: '04039010',
    taxRateDefault: 12,
    productCount: 8,
    status: 'ACTIVE',
  },
  {
    id: 'cat-05',
    name: 'Ice Cream & Frozen',
    code: 'CAT-ICE-FRZ',
    description: 'Party tubs, family bricks, impulse cones and kulfis',
    icon: '🍦',
    hsnDefault: '21050000',
    taxRateDefault: 18,
    productCount: 22,
    status: 'ACTIVE',
  },
];

const INITIAL_BRANDS: ManufacturerBrand[] = [
  {
    id: 'br-01',
    name: 'Amul',
    code: 'BR-AMUL',
    originCity: 'Anand, Gujarat',
    contactPerson: 'Ramesh K. Patel',
    contactPhone: '+91 98250 11223',
    productCount: 34,
    status: 'ACTIVE',
  },
  {
    id: 'br-02',
    name: 'Mother Dairy',
    code: 'BR-MD',
    originCity: 'Delhi / NCR',
    contactPerson: 'Sunil Verma',
    contactPhone: '+91 98110 44556',
    productCount: 20,
    status: 'ACTIVE',
  },
  {
    id: 'br-03',
    name: 'Gowardhan',
    code: 'BR-GOW',
    originCity: 'Manchar, Pune',
    contactPerson: 'Pravin S. Gaikwad',
    contactPhone: '+91 94220 88990',
    productCount: 16,
    status: 'ACTIVE',
  },
  {
    id: 'br-04',
    name: 'Nandini',
    code: 'BR-NAN',
    originCity: 'Bengaluru, Karnataka',
    contactPerson: 'Anand Kumar',
    contactPhone: '+91 94480 33445',
    productCount: 12,
    status: 'ACTIVE',
  },
  {
    id: 'br-05',
    name: 'Warana',
    code: 'BR-WAR',
    originCity: 'Kolhapur, Maharashtra',
    contactPerson: 'Sachin Patil',
    contactPhone: '+91 98223 77881',
    productCount: 9,
    status: 'ACTIVE',
  },
];

const INITIAL_TIERS: TierPriceRule[] = [
  {
    id: 'tier-01',
    tierName: 'Standard Wholesale (Tier-1)',
    customerSegment: 'High-Volume Distributors & Wholesalers',
    marginPercent: 6.5,
    discountOffBase: 5.0,
    creditDaysAllowed: 15,
    minOrderValue: 25000,
    status: 'ACTIVE',
  },
  {
    id: 'tier-02',
    tierName: 'Modern Trade / Supermarket Chains',
    customerSegment: 'Reliance Retail, DMart, Spencers Hubs',
    marginPercent: 8.0,
    discountOffBase: 4.0,
    creditDaysAllowed: 30,
    minOrderValue: 50000,
    status: 'ACTIVE',
  },
  {
    id: 'tier-03',
    tierName: 'General Trade / Kirana Retailers',
    customerSegment: 'Neighborhood dairy stalls and general merchants',
    marginPercent: 12.0,
    discountOffBase: 0.0,
    creditDaysAllowed: 7,
    minOrderValue: 2000,
    status: 'ACTIVE',
  },
  {
    id: 'tier-04',
    tierName: 'Institutional & HoReCa (Hotels/Caterers)',
    customerSegment: 'Hotels, Sweet Marts, Institutional Kitchens',
    marginPercent: 9.5,
    discountOffBase: 3.5,
    creditDaysAllowed: 14,
    minOrderValue: 15000,
    status: 'ACTIVE',
  },
];

const INITIAL_VOLUME_RULES: VolumeDiscountRule[] = [
  {
    id: 'vol-01',
    productCategory: 'Fresh Milk',
    minVolumeQuantity: 100, // pouches
    discountPercent: 2.5,
    validUntil: '2026-12-31',
    notes: 'Applicable on 500ml and 1L milk crates on daily morning indents',
  },
  {
    id: 'vol-02',
    productCategory: 'Paneer & Curd',
    minVolumeQuantity: 25, // packs
    discountPercent: 4.0,
    validUntil: '2026-12-31',
    notes: 'Bulk discount for weekend wedding indents',
  },
  {
    id: 'vol-03',
    productCategory: 'Ghee & Butter',
    minVolumeQuantity: 15, // tins/cartons
    discountPercent: 5.0,
    validUntil: '2026-12-31',
    notes: 'Quarterly purchase incentive for Tier-1 Wholesalers',
  },
];

const INITIAL_PRICE_AUDIT: PriceAuditLog[] = [
  {
    id: 'aud-01',
    sku: 'SKU-MILK-TM500',
    productName: 'Amul Taaza Toned Milk (500ml)',
    oldPrice: 26.0,
    newPrice: 27.0,
    effectiveDate: '2026-03-01',
    changedBy: 'Prakash Deshmukh (Commercial Head)',
    reason: 'Raw milk procurement rate revision by GCMMF',
  },
  {
    id: 'aud-02',
    sku: 'SKU-PAN-MAL200',
    productName: 'Nandini Malai Fresh Paneer (200g)',
    oldPrice: 88.0,
    newPrice: 92.0,
    effectiveDate: '2026-02-15',
    changedBy: 'Anjali Sharma (Pricing Mgr)',
    reason: 'Cold-chain transport diesel surcharge adjustment',
  },
  {
    id: 'aud-03',
    sku: 'SKU-GHEE-CW1000',
    productName: 'Mother Dairy Pure Cow Ghee (1L Tin)',
    oldPrice: 610.0,
    newPrice: 625.0,
    effectiveDate: '2026-01-20',
    changedBy: 'Super Admin',
    reason: 'Annual wholesale price index revision',
  },
];

export const ProductCatalogHub: React.FC = () => {
  // Navigation active tab inside Product Hub
  const [activeHubTab, setActiveHubTab] = useState<ProductHubTab>('catalog');

  // Master Products State
  const [products, setProducts] = useState<MasterProduct[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<ProductCategoryItem[]>(INITIAL_CATEGORIES);
  const [brands, setBrands] = useState<ManufacturerBrand[]>(INITIAL_BRANDS);
  const [tierRules, setTierRules] = useState<TierPriceRule[]>(INITIAL_TIERS);
  const [volumeRules, setVolumeRules] = useState<VolumeDiscountRule[]>(INITIAL_VOLUME_RULES);
  const [priceAuditLogs, setPriceAuditLogs] = useState<PriceAuditLog[]>(INITIAL_PRICE_AUDIT);

  // Filters & Search for Catalog Table
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [stockStatusFilter, setStockStatusFilter] = useState<'ALL' | 'AVAILABLE' | 'LOW_STOCK' | 'STOCKOUT'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  // Drawer / Modal states
  const [selectedProductForVariants, setSelectedProductForVariants] = useState<MasterProduct | null>(null);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<MasterProduct | null>(null);
  const [deletionGuardModal, setDeletionGuardModal] = useState<{ isOpen: boolean; product: MasterProduct | null; blockedReason?: string }>({
    isOpen: false,
    product: null,
  });

  // Modal for new Category / Brand
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [isAddBrandModalOpen, setIsAddBrandModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryCode, setNewCategoryCode] = useState('');
  const [newCategoryHsn, setNewCategoryHsn] = useState('04010000');
  const [newCategoryTax, setNewCategoryTax] = useState(5);
  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandOrigin, setNewBrandOrigin] = useState('');
  const [newBrandContact, setNewBrandContact] = useState('');

  // Barcode / Label generation state
  const [selectedBarcodeSku, setSelectedBarcodeSku] = useState<string>(INITIAL_PRODUCTS[0].sku);
  const [labelDimension, setLabelDimension] = useState<'50x25' | '75x50' | '100x150'>('50x25');
  const [barcodeSymbology, setBarcodeSymbology] = useState<'CODE128' | 'EAN13' | 'QR'>('EAN13');
  const [printCopies, setPrintCopies] = useState<number>(24);
  const [printFeedback, setPrintFeedback] = useState<string | null>(null);

  // Form state for Add/Edit Product
  const [formSku, setFormSku] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState(INITIAL_CATEGORIES[0].name);
  const [formBrand, setFormBrand] = useState(INITIAL_BRANDS[0].name);
  const [formBaseUnit, setFormBaseUnit] = useState('Pouch (500ml)');
  const [formPurchaseCost, setFormPurchaseCost] = useState<number>(20.0);
  const [formSellingPrice, setFormSellingPrice] = useState<number>(25.0);
  const [formMrp, setFormMrp] = useState<number>(26.0);
  const [formHsnCode, setFormHsnCode] = useState('04012000');
  const [formTaxRate, setFormTaxRate] = useState<number>(5);
  const [formMoq, setFormMoq] = useState<number>(20);
  const [formReorderPoint, setFormReorderPoint] = useState<number>(100);
  const [formSafetyStock, setFormSafetyStock] = useState<number>(50);
  const [formShelfLife, setFormShelfLife] = useState<number>(3);
  const [formStorageTemp, setFormStorageTemp] = useState('2°C - 4°C Cold Chain');
  const [autoGenerateBarcode, setAutoGenerateBarcode] = useState(true);

  // Open modal for editing
  const handleOpenEdit = (p: MasterProduct) => {
    setEditingProduct(p);
    setFormSku(p.sku);
    setFormName(p.name);
    setFormCategory(p.category);
    setFormBrand(p.brand);
    setFormBaseUnit(p.baseUnit);
    setFormPurchaseCost(p.purchaseCost);
    setFormSellingPrice(p.sellingPrice);
    setFormMrp(p.mrp);
    setFormHsnCode(p.hsnCode);
    setFormTaxRate(p.taxRate);
    setFormMoq(p.moq);
    setFormReorderPoint(p.reorderPoint);
    setFormSafetyStock(p.safetyStock);
    setFormShelfLife(p.shelfLifeDays || 5);
    setFormStorageTemp(p.storageTemp || 'Ambient');
    setIsAddProductModalOpen(true);
  };

  // Open modal for adding
  const handleOpenAdd = () => {
    setEditingProduct(null);
    const generatedSku = `SKU-DRY-${Math.floor(1000 + Math.random() * 9000)}`;
    setFormSku(generatedSku);
    setFormName('');
    setFormCategory(categories[0]?.name || 'Fresh Milk');
    setFormBrand(brands[0]?.name || 'Amul');
    setFormBaseUnit('Pouch (500ml)');
    setFormPurchaseCost(22.0);
    setFormSellingPrice(25.0);
    setFormMrp(26.0);
    setFormHsnCode('04012000');
    setFormTaxRate(5);
    setFormMoq(24);
    setFormReorderPoint(200);
    setFormSafetyStock(80);
    setFormShelfLife(3);
    setFormStorageTemp('2°C - 4°C Cold Chain');
    setAutoGenerateBarcode(true);
    setIsAddProductModalOpen(true);
  };

  // Save product (Add or Update)
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    if (editingProduct) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === editingProduct.id
            ? {
                ...item,
                sku: formSku,
                name: formName,
                category: formCategory,
                brand: formBrand,
                baseUnit: formBaseUnit,
                purchaseCost: Number(formPurchaseCost),
                sellingPrice: Number(formSellingPrice),
                mrp: Number(formMrp),
                hsnCode: formHsnCode,
                taxRate: Number(formTaxRate),
                moq: Number(formMoq),
                reorderPoint: Number(formReorderPoint),
                safetyStock: Number(formSafetyStock),
                shelfLifeDays: Number(formShelfLife),
                storageTemp: formStorageTemp,
              }
            : item
        )
      );
    } else {
      const newProd: MasterProduct = {
        id: `prod-${Date.now()}`,
        sku: formSku,
        name: formName,
        category: formCategory,
        brand: formBrand,
        baseUnit: formBaseUnit,
        purchaseCost: Number(formPurchaseCost),
        sellingPrice: Number(formSellingPrice),
        mrp: Number(formMrp),
        hsnCode: formHsnCode,
        taxRate: Number(formTaxRate),
        moq: Number(formMoq),
        reorderPoint: Number(formReorderPoint),
        safetyStock: Number(formSafetyStock),
        shelfLifeDays: Number(formShelfLife),
        storageTemp: formStorageTemp,
        physicalStock: 0,
        reservedStock: 0,
        availableStock: 0,
        status: 'ACTIVE',
        hasOrderHistory: false,
        createdAt: new Date().toISOString().split('T')[0],
        variants: [
          {
            id: `var-${Date.now()}`,
            sku: `${formSku}-STD`,
            name: `${formName} (Standard)`,
            attributeType: 'Packaging',
            attributeValue: formBaseUnit,
            barcode: `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
            price: Number(formSellingPrice),
            purchaseCost: Number(formPurchaseCost),
            stockPhysical: 0,
            stockReserved: 0,
            stockAvailable: 0,
            isActive: true,
          },
        ],
      };
      setProducts((prev) => [newProd, ...prev]);
    }
    setIsAddProductModalOpen(false);
  };

  // Toggle active/inactive
  const handleToggleStatus = (prodId: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === prodId ? { ...p, status: p.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' } : p
      )
    );
  };

  // Attempt Delete Guard (BR-07)
  const handleDeleteAttempt = (p: MasterProduct) => {
    if (p.hasOrderHistory) {
      setDeletionGuardModal({
        isOpen: true,
        product: p,
        blockedReason:
          'Deletion blocked by Rule BR-07: This SKU has linked historical sales orders, batch inward logs, or billing records. Immutable audit trail protects financial and dispatch records. You may deactivate the SKU instead.',
      });
    } else {
      setDeletionGuardModal({
        isOpen: true,
        product: p,
        blockedReason: undefined,
      });
    }
  };

  const handleConfirmSoftDelete = () => {
    if (deletionGuardModal.product) {
      setProducts((prev) => prev.filter((p) => p.id !== deletionGuardModal.product?.id));
    }
    setDeletionGuardModal({ isOpen: false, product: null });
  };

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
      const matchesBrand = brandFilter === 'ALL' || p.brand === brandFilter;
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;

      let matchesStock = true;
      if (stockStatusFilter === 'AVAILABLE') {
        matchesStock = p.availableStock > p.reorderPoint;
      } else if (stockStatusFilter === 'LOW_STOCK') {
        matchesStock = p.availableStock > 0 && p.availableStock <= p.reorderPoint;
      } else if (stockStatusFilter === 'STOCKOUT') {
        matchesStock = p.availableStock <= 0;
      }

      return matchesSearch && matchesCategory && matchesBrand && matchesStatus && matchesStock;
    });
  }, [products, searchQuery, categoryFilter, brandFilter, statusFilter, stockStatusFilter]);

  // Selected product for barcode preview
  const currentBarcodeProduct = useMemo(() => {
    return products.find((p) => p.sku === selectedBarcodeSku) || products[0];
  }, [products, selectedBarcodeSku]);

  return (
    <div className="space-y-5">
      {/* Top Header & Operational Tab Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#D6D3C8] pb-4 bg-white p-4 rounded-xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-[#064E3B] text-white flex items-center justify-center shadow">
              <Package className="w-5 h-5 text-[#6EE7B7]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#1F2937] tracking-tight">Product Catalog & Master Hub</h1>
              <p className="text-xs text-[#64748B]">
                SKU master directory, multi-attribute variants, tiered price lists, and barcode label generator
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              // Quick export mock CSV
              const csvContent =
                'data:text/csv;charset=utf-8,SKU,Name,Category,Brand,Price,Stock\n' +
                products.map((p) => `"${p.sku}","${p.name}","${p.category}","${p.brand}",${p.sellingPrice},${p.availableStock}`).join('\n');
              const encodedUri = encodeURI(csvContent);
              const link = document.createElement('a');
              link.setAttribute('href', encodedUri);
              link.setAttribute('download', `Delivshop_ProductCatalog_${Date.now()}.csv`);
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="text-xs border-[#D6D3C8] text-[#1F2937]"
          >
            <Download className="w-3.5 h-3.5 mr-1 text-[#047857]" /> Export Catalog
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenAdd}
            className="text-xs bg-[#047857] hover:bg-[#065F46] text-white"
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> + Add New Product
          </Button>
        </div>
      </div>

      {/* High-Velocity Navigation Sub-Tabs */}
      <div className="flex items-center border-b border-[#D6D3C8] bg-[#F9FAFB] p-1.5 rounded-lg gap-2 text-sm">
        <button
          onClick={() => setActiveHubTab('catalog')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
            activeHubTab === 'catalog'
              ? 'bg-[#064E3B] text-white shadow-sm'
              : 'text-[#64748B] hover:text-[#1F2937] hover:bg-white'
          }`}
        >
          <Package className="w-4 h-4" />
          Catalog & Variants
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${
              activeHubTab === 'catalog' ? 'bg-[#047857] text-[#D1FAE5]' : 'bg-[#E5E7EB] text-[#4B5563]'
            }`}
          >
            {products.length}
          </span>
        </button>

        <button
          onClick={() => setActiveHubTab('taxonomy')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
            activeHubTab === 'taxonomy'
              ? 'bg-[#064E3B] text-white shadow-sm'
              : 'text-[#64748B] hover:text-[#1F2937] hover:bg-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          Categories & Brands
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${
              activeHubTab === 'taxonomy' ? 'bg-[#047857] text-[#D1FAE5]' : 'bg-[#E5E7EB] text-[#4B5563]'
            }`}
          >
            {categories.length + brands.length}
          </span>
        </button>

        <button
          onClick={() => setActiveHubTab('pricing')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
            activeHubTab === 'pricing'
              ? 'bg-[#064E3B] text-white shadow-sm'
              : 'text-[#64748B] hover:text-[#1F2937] hover:bg-white'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          Pricing Matrix & Books
        </button>

        <button
          onClick={() => setActiveHubTab('barcodes')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
            activeHubTab === 'barcodes'
              ? 'bg-[#064E3B] text-white shadow-sm'
              : 'text-[#64748B] hover:text-[#1F2937] hover:bg-white'
          }`}
        >
          <Barcode className="w-4 h-4" />
          Barcodes & Thermal Labels
        </button>
      </div>

      {/* TAB 1: CATALOG & VARIANTS MASTER */}
      {activeHubTab === 'catalog' && (
        <div className="space-y-4">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card className="p-3 border-l-4 border-l-[#047857] bg-white">
              <span className="text-xs text-[#64748B] font-medium">Total Active SKUs</span>
              <div className="text-xl font-bold text-[#1F2937] mt-0.5">
                {products.filter((p) => p.status === 'ACTIVE').length}
              </div>
              <span className="text-[11px] text-[#047857]">Across {categories.length} dairy categories</span>
            </Card>

            <Card className="p-3 border-l-4 border-l-[#2563EB] bg-white">
              <span className="text-xs text-[#64748B] font-medium">Total Physical Units</span>
              <div className="text-xl font-bold text-[#1F2937] mt-0.5">
                {products.reduce((acc, p) => acc + p.physicalStock, 0).toLocaleString()}
              </div>
              <span className="text-[11px] text-[#2563EB]">Central depots & hubs</span>
            </Card>

            <Card className="p-3 border-l-4 border-l-[#D97706] bg-white">
              <span className="text-xs text-[#64748B] font-medium">Low Stock Warnings</span>
              <div className="text-xl font-bold text-[#D97706] mt-0.5">
                {products.filter((p) => p.availableStock > 0 && p.availableStock <= p.reorderPoint).length}
              </div>
              <span className="text-[11px] text-[#D97706]">Below minimum reorder point</span>
            </Card>

            <Card className="p-3 border-l-4 border-l-[#DC2626] bg-white">
              <span className="text-xs text-[#64748B] font-medium">Critical Stockouts</span>
              <div className="text-xl font-bold text-[#DC2626] mt-0.5">
                {products.filter((p) => p.availableStock <= 0).length}
              </div>
              <span className="text-[11px] text-[#DC2626]">Urgent PO generation required</span>
            </Card>
          </div>

          {/* Filtering and Search Controls */}
          <Card className="p-3 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1 min-w-[260px]">
                <div className="relative w-full">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#9CA3AF]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by Product Name, SKU, Brand, or Barcode..."
                    className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#D6D3C8] focus:outline-none focus:ring-1 focus:ring-[#047857]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {/* Category Filter */}
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-2.5 py-1.5 border border-[#D6D3C8] rounded-md bg-white text-[#1F2937]"
                >
                  <option value="ALL">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>

                {/* Brand Filter */}
                <select
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                  className="px-2.5 py-1.5 border border-[#D6D3C8] rounded-md bg-white text-[#1F2937]"
                >
                  <option value="ALL">All Brands</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>

                {/* Stock Status Pill Filter */}
                <select
                  value={stockStatusFilter}
                  onChange={(e) => setStockStatusFilter(e.target.value as any)}
                  className="px-2.5 py-1.5 border border-[#D6D3C8] rounded-md bg-white text-[#1F2937]"
                >
                  <option value="ALL">All Stock Levels</option>
                  <option value="AVAILABLE">Adequate Stock</option>
                  <option value="LOW_STOCK">Low Stock ⚠️</option>
                  <option value="STOCKOUT">Stockout 🛑</option>
                </select>

                {/* Status Toggle */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-2.5 py-1.5 border border-[#D6D3C8] rounded-md bg-white text-[#1F2937]"
                >
                  <option value="ALL">Status: All</option>
                  <option value="ACTIVE">Active Only</option>
                  <option value="INACTIVE">Inactive Only</option>
                </select>

                {(searchQuery || categoryFilter !== 'ALL' || brandFilter !== 'ALL' || stockStatusFilter !== 'ALL' || statusFilter !== 'ALL') && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery('');
                      setCategoryFilter('ALL');
                      setBrandFilter('ALL');
                      setStockStatusFilter('ALL');
                      setStatusFilter('ALL');
                    }}
                    className="text-xs text-[#DC2626] border-[#DC2626]"
                  >
                    Reset Filters
                  </Button>
                )}
              </div>
            </div>
          </Card>

          {/* Master Responsive Table */}
          <Card className="overflow-hidden bg-white shadow-sm border border-[#D6D3C8]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F0FDF4] text-[#064E3B] font-semibold border-b border-[#D6D3C8]">
                    <th className="py-3 px-3">SKU & Item Details</th>
                    <th className="py-3 px-3">Category & Brand</th>
                    <th className="py-3 px-3">UoM & Packaging</th>
                    <th className="py-3 px-3 text-right">Purchase Cost</th>
                    <th className="py-3 px-3 text-right">Selling Price / MRP</th>
                    <th className="py-3 px-3 text-center">Tax (HSN)</th>
                    <th className="py-3 px-3 text-right">Available Stock</th>
                    <th className="py-3 px-3 text-center">Variants</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-8 text-center text-[#64748B]">
                        No matching products found matching your search or filters.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((p) => {
                      const isLowStock = p.availableStock > 0 && p.availableStock <= p.reorderPoint;
                      const isStockout = p.availableStock <= 0;

                      return (
                        <tr key={p.id} className="hover:bg-[#FAFBF9] transition-colors">
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded bg-[#ECFDF5] border border-[#A7AE9F] flex items-center justify-center font-bold text-[#047857]">
                                {p.category === 'Fresh Milk' ? '🥛' : p.category === 'Paneer & Curd' ? '🧀' : '📦'}
                              </div>
                              <div>
                                <div className="font-semibold text-[#1F2937] hover:text-[#047857] cursor-pointer" onClick={() => handleOpenEdit(p)}>
                                  {p.name}
                                </div>
                                <div className="text-[11px] text-[#64748B] font-mono">{p.sku}</div>
                              </div>
                            </div>
                          </td>

                          <td className="py-2.5 px-3">
                            <div className="font-medium text-[#1F2937]">{p.category}</div>
                            <div className="text-[11px] text-[#64748B]">{p.brand}</div>
                          </td>

                          <td className="py-2.5 px-3">
                            <span className="inline-block px-2 py-0.5 bg-[#F1F5F9] rounded text-[#334155] font-mono text-[11px]">
                              {p.baseUnit}
                            </span>
                            <div className="text-[10px] text-[#64748B] mt-0.5">MOQ: {p.moq} units</div>
                          </td>

                          <td className="py-2.5 px-3 text-right font-mono text-[#374151]">
                            ₹{p.purchaseCost.toFixed(2)}
                          </td>

                          <td className="py-2.5 px-3 text-right">
                            <div className="font-bold text-[#047857] font-mono">₹{p.sellingPrice.toFixed(2)}</div>
                            <div className="text-[10px] text-[#64748B] line-through font-mono">MRP ₹{p.mrp.toFixed(2)}</div>
                          </td>

                          <td className="py-2.5 px-3 text-center">
                            <span className="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] font-medium text-[10px]">
                              GST {p.taxRate}%
                            </span>
                            <div className="text-[10px] text-[#64748B] font-mono">{p.hsnCode}</div>
                          </td>

                          <td className="py-2.5 px-3 text-right">
                            <div
                              className={`font-bold font-mono ${
                                isStockout ? 'text-[#DC2626]' : isLowStock ? 'text-[#D97706]' : 'text-[#047857]'
                              }`}
                            >
                              {p.availableStock.toLocaleString()}
                            </div>
                            <div className="text-[10px] text-[#64748B]">
                              Phys: {p.physicalStock} | Res: {p.reservedStock}
                            </div>
                          </td>

                          <td className="py-2.5 px-3 text-center">
                            {p.variants.length > 0 ? (
                              <button
                                onClick={() => setSelectedProductForVariants(p)}
                                className="inline-flex items-center gap-1 px-2 py-1 bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#065F46] rounded text-[11px] font-medium transition-colors"
                              >
                                <span>{p.variants.length} Variants</span>
                                <ChevronRight className="w-3 h-3" />
                              </button>
                            ) : (
                              <span className="text-[#9CA3AF] text-[11px]">—</span>
                            )}
                          </td>

                          <td className="py-2.5 px-3 text-center">
                            <button
                              onClick={() => handleToggleStatus(p.id)}
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-colors ${
                                p.status === 'ACTIVE'
                                  ? 'bg-[#D1FAE5] text-[#047857] hover:bg-[#A7F3D0]'
                                  : 'bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB]'
                              }`}
                            >
                              {p.status}
                            </button>
                          </td>

                          <td className="py-2.5 px-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleOpenEdit(p)}
                                title="Edit Product Specs"
                                className="p-1 rounded hover:bg-[#F3F4F6] text-[#64748B] hover:text-[#047857]"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedBarcodeSku(p.sku);
                                  setActiveHubTab('barcodes');
                                }}
                                title="Generate Barcode / Label"
                                className="p-1 rounded hover:bg-[#F3F4F6] text-[#64748B] hover:text-[#2563EB]"
                              >
                                <Barcode className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteAttempt(p)}
                                title="Delete or Deactivate SKU"
                                className="p-1 rounded hover:bg-[#FEE2E2] text-[#DC2626]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: CATEGORIES & BRANDS TAXONOMY */}
      {activeHubTab === 'taxonomy' && (
        <div className="space-y-6">
          {/* Categories Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#1F2937] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#047857]" /> Product Categories
                </h2>
                <p className="text-xs text-[#64748B]">Manage departmental classifications, default HSN & GST slabs</p>
              </div>
              <Button
                size="sm"
                variant="primary"
                onClick={() => setIsAddCategoryModalOpen(true)}
                className="text-xs bg-[#047857] hover:bg-[#065F46] text-white"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> + Add Category
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {categories.map((cat) => (
                <Card key={cat.id} className="p-4 bg-white border border-[#D6D3C8] hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{cat.icon}</span>
                      <div>
                        <h3 className="font-semibold text-sm text-[#1F2937]">{cat.name}</h3>
                        <span className="font-mono text-[11px] text-[#64748B]">{cat.code}</span>
                      </div>
                    </div>
                    <Badge variant={cat.status === 'ACTIVE' ? 'success' : 'default'} size="sm">
                      {cat.status}
                    </Badge>
                  </div>

                  <p className="text-xs text-[#64748B] mt-2 line-clamp-2">{cat.description}</p>

                  <div className="mt-3 pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[#9CA3AF]">Default Tax: </span>
                      <span className="font-semibold text-[#1F2937]">GST {cat.taxRateDefault}%</span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF]">SKUs: </span>
                      <span className="font-bold text-[#047857]">{cat.productCount} Items</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Brands Section */}
          <div className="space-y-3 pt-4 border-t border-[#D6D3C8]">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#1F2937] flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#047857]" /> Manufacturer Brands & Cooperatives
                </h2>
                <p className="text-xs text-[#64748B]">Procurement brands, parent dairies, and authorized suppliers</p>
              </div>
              <Button
                size="sm"
                variant="primary"
                onClick={() => setIsAddBrandModalOpen(true)}
                className="text-xs bg-[#047857] hover:bg-[#065F46] text-white"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> + Add Manufacturer Brand
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {brands.map((br) => (
                <Card key={br.id} className="p-4 bg-white border border-[#D6D3C8] hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-[#1F2937]">{br.name}</h3>
                      <span className="font-mono text-[11px] text-[#64748B]">{br.code}</span>
                    </div>
                    <Badge variant="success" size="sm">
                      {br.status}
                    </Badge>
                  </div>

                  <div className="mt-2 text-xs text-[#4B5563] space-y-1">
                    <div>
                      <span className="text-[#9CA3AF]">Origin: </span>
                      <span>{br.originCity}</span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF]">Contact: </span>
                      <span>{br.contactPerson}</span> ({br.contactPhone})
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-xs">
                    <span className="text-[#64748B]">Catalog Coverage:</span>
                    <span className="font-bold text-[#047857]">{br.productCount} SKUs Linked</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PRICING MATRIX & BOOKS */}
      {activeHubTab === 'pricing' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#1F2937] flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-[#047857]" /> B2B Price Books & Customer Tier Matrix
              </h2>
              <p className="text-xs text-[#64748B]">
                Define tiered pricing models, bulk quantity discounts, and price change audit records
              </p>
            </div>
          </div>

          {/* Tier Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {tierRules.map((tier) => (
              <Card key={tier.id} className="p-4 bg-white border-t-4 border-t-[#047857] shadow-sm">
                <h3 className="font-bold text-sm text-[#1F2937]">{tier.tierName}</h3>
                <p className="text-[11px] text-[#64748B] mt-1 h-8">{tier.customerSegment}</p>

                <div className="mt-3 space-y-2 text-xs pt-2 border-t border-[#E5E7EB]">
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Base Discount:</span>
                    <span className="font-bold text-[#047857]">{tier.discountOffBase}% off MRP</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Credit Window:</span>
                    <span className="font-medium text-[#1F2937]">{tier.creditDaysAllowed} Days Max</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Min Order Value:</span>
                    <span className="font-mono font-medium text-[#1F2937]">₹{tier.minOrderValue.toLocaleString()}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Volume Discount Rules */}
          <Card className="p-4 bg-white">
            <h3 className="font-bold text-sm text-[#1F2937] mb-3 flex items-center gap-2">
              <Percent className="w-4 h-4 text-[#D97706]" /> Active Volume Discount Automations
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#F9FAFB] text-[#64748B] border-b">
                    <th className="py-2 px-3">Target Category</th>
                    <th className="py-2 px-3">Min Order Volume</th>
                    <th className="py-2 px-3">Discount Percent</th>
                    <th className="py-2 px-3">Validity</th>
                    <th className="py-2 px-3">Application Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {volumeRules.map((v) => (
                    <tr key={v.id} className="hover:bg-[#FAFBF9]">
                      <td className="py-2 px-3 font-semibold text-[#1F2937]">{v.productCategory}</td>
                      <td className="py-2 px-3 font-mono">{v.minVolumeQuantity} Units / Crates</td>
                      <td className="py-2 px-3">
                        <span className="px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] font-bold">
                          +{v.discountPercent}% Off
                        </span>
                      </td>
                      <td className="py-2 px-3 text-[#64748B]">{v.validUntil}</td>
                      <td className="py-2 px-3 text-[#64748B]">{v.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Price Change Audit Logs */}
          <Card className="p-4 bg-white">
            <h3 className="font-bold text-sm text-[#1F2937] mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#2563EB]" /> Price History & Versioned Change Audit Trail
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#F9FAFB] text-[#64748B] border-b">
                    <th className="py-2 px-3">Effective Date</th>
                    <th className="py-2 px-3">SKU & Item</th>
                    <th className="py-2 px-3 text-right">Old Price</th>
                    <th className="py-2 px-3 text-right">New Price</th>
                    <th className="py-2 px-3">Approved By</th>
                    <th className="py-2 px-3">Commercial Justification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {priceAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#FAFBF9]">
                      <td className="py-2 px-3 font-mono text-[#64748B]">{log.effectiveDate}</td>
                      <td className="py-2 px-3">
                        <span className="font-medium text-[#1F2937]">{log.productName}</span>
                        <span className="ml-2 font-mono text-[11px] text-[#64748B]">({log.sku})</span>
                      </td>
                      <td className="py-2 px-3 text-right font-mono line-through text-[#64748B]">
                        ₹{log.oldPrice.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-[#047857]">
                        ₹{log.newPrice.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-[#1F2937]">{log.changedBy}</td>
                      <td className="py-2 px-3 text-[#64748B]">{log.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 4: BARCODES & THERMAL LABELS */}
      {activeHubTab === 'barcodes' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Label Configuration Panel */}
          <Card className="p-4 bg-white space-y-4">
            <h3 className="font-bold text-sm text-[#1F2937] flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#047857]" /> Label Printing Parameters
            </h3>

            <div>
              <label className="block text-xs font-medium text-[#1F2937] mb-1">Select Product SKU</label>
              <select
                value={selectedBarcodeSku}
                onChange={(e) => setSelectedBarcodeSku(e.target.value)}
                className="w-full text-xs p-2 border border-[#D6D3C8] rounded-md bg-white text-[#1F2937]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.sku}>
                    {p.name} ({p.sku})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1F2937] mb-1">Barcode Symbology</label>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {(['EAN13', 'CODE128', 'QR'] as const).map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => setBarcodeSymbology(sym)}
                    className={`py-1.5 px-2 rounded font-mono text-center border ${
                      barcodeSymbology === sym
                        ? 'bg-[#064E3B] text-white border-[#064E3B]'
                        : 'bg-white text-[#64748B] border-[#D6D3C8]'
                    }`}
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1F2937] mb-1">Thermal Label Size</label>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {(
                  [
                    { id: '50x25', label: '50 x 25 mm', desc: 'Item Pouch' },
                    { id: '75x50', label: '75 x 50 mm', desc: 'Outer Crate' },
                    { id: '100x150', label: '100x150 mm', desc: 'Pallet/Dock' },
                  ] as const
                ).map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => setLabelDimension(sz.id)}
                    className={`py-1.5 px-2 rounded text-center border ${
                      labelDimension === sz.id
                        ? 'bg-[#064E3B] text-white border-[#064E3B]'
                        : 'bg-white text-[#64748B] border-[#D6D3C8]'
                    }`}
                  >
                    <div className="font-semibold text-[11px]">{sz.label}</div>
                    <div className="text-[9px] opacity-80">{sz.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1F2937] mb-1">Print Quantity (Copies)</label>
              <input
                type="number"
                min={1}
                max={500}
                value={printCopies}
                onChange={(e) => setPrintCopies(Number(e.target.value))}
                className="w-full text-xs p-2 border border-[#D6D3C8] rounded-md"
              />
            </div>

            <Button
              variant="primary"
              onClick={() => {
                setPrintFeedback(`Simulated dispatch to Zebra ZD421 Thermal Printer: ${printCopies} copies queued!`);
                setTimeout(() => setPrintFeedback(null), 4000);
              }}
              className="w-full text-xs bg-[#047857] hover:bg-[#065F46] text-white mt-2"
            >
              <Printer className="w-3.5 h-3.5 mr-2" /> Print Batch Labels ({printCopies} Units)
            </Button>

            {printFeedback && (
              <div className="p-2 bg-[#D1FAE5] text-[#065F46] rounded text-xs flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" /> {printFeedback}
              </div>
            )}
          </Card>

          {/* Interactive Visual Thermal Label Preview */}
          <Card className="md:col-span-2 p-6 bg-[#F9FAFB] flex flex-col items-center justify-center border-2 border-dashed border-[#D6D3C8]">
            <span className="text-xs font-semibold text-[#64748B] mb-3">WYSIWYG Thermal Label Preview</span>

            {/* Simulated Physical Thermal Sticker */}
            <div
              className="bg-white border-2 border-black rounded shadow-md p-4 flex flex-col justify-between font-sans text-black"
              style={{
                width: labelDimension === '50x25' ? '280px' : labelDimension === '75x50' ? '340px' : '400px',
                minHeight: labelDimension === '50x25' ? '160px' : labelDimension === '75x50' ? '220px' : '300px',
              }}
            >
              <div>
                <div className="flex items-center justify-between border-b border-black pb-1 mb-2">
                  <span className="font-black text-xs tracking-wider uppercase">{currentBarcodeProduct.brand}</span>
                  <span className="text-[10px] font-mono font-bold">HSN: {currentBarcodeProduct.hsnCode}</span>
                </div>

                <div className="font-bold text-sm leading-tight">{currentBarcodeProduct.name}</div>
                <div className="text-[10px] text-gray-700 font-mono mt-0.5">
                  SKU: {currentBarcodeProduct.sku} | Unit: {currentBarcodeProduct.baseUnit}
                </div>
              </div>

              {/* Barcode Graphic Renderer */}
              <div className="my-3 text-center flex flex-col items-center">
                {barcodeSymbology === 'QR' ? (
                  <div className="w-24 h-24 bg-black p-1 rounded">
                    {/* SVG QR Code Simulation */}
                    <div className="w-full h-full bg-white p-1 grid grid-cols-6 grid-rows-6 gap-0.5">
                      <div className="bg-black col-span-2 row-span-2"></div>
                      <div className="bg-black col-span-1"></div>
                      <div className="bg-black col-span-2 row-span-2 col-start-5"></div>
                      <div className="bg-black col-start-3 row-start-3"></div>
                      <div className="bg-black col-start-4 row-start-4"></div>
                      <div className="bg-black col-span-2 row-span-2 row-start-5"></div>
                      <div className="bg-black col-start-4 row-start-5"></div>
                      <div className="bg-black col-start-6 row-start-6"></div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    {/* Real SVG Barcode Strips */}
                    <svg className="w-48 h-12" viewBox="0 0 100 30" preserveAspectRatio="none">
                      {[
                        2, 4, 5, 8, 10, 11, 14, 16, 17, 19, 22, 23, 26, 28, 30, 31, 35, 37, 39, 41, 42, 46, 48, 50,
                        53, 54, 57, 59, 61, 63, 67, 68, 70, 72, 75, 77, 78, 81, 83, 86, 88, 90, 93, 95, 98,
                      ].map((x, i) => (
                        <rect key={i} x={x} y="0" width={i % 3 === 0 ? '1.5' : '0.8'} height="30" fill="black" />
                      ))}
                    </svg>
                    <span className="text-[11px] font-mono tracking-widest mt-1">
                      {currentBarcodeProduct.variants[0]?.barcode || '8901262010014'}
                    </span>
                  </div>
                )}
              </div>

              <div className="border-t border-black pt-1 text-[10px] flex items-center justify-between">
                <div>
                  <span className="font-bold">MRP: ₹{currentBarcodeProduct.mrp.toFixed(2)}</span>
                  <span className="text-[9px] text-gray-600 block">(Inc. all taxes)</span>
                </div>
                <div className="text-right">
                  <span className="font-bold block">Pkd: {new Date().toLocaleDateString('en-IN')}</span>
                  <span className="text-[9px] text-gray-600">Storage: {currentBarcodeProduct.storageTemp}</span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-[#64748B] mt-4 max-w-sm text-center">
              Compatible with standard Zebra, TSC, and Citizen 203 DPI / 300 DPI thermal transfer printers using ZPL / EPL
              drivers.
            </p>
          </Card>
        </div>
      )}

      {/* VARIANTS SLIDE-OVER DRAWER */}
      {selectedProductForVariants && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between">
            <div>
              <div className="p-4 border-b border-[#D6D3C8] flex items-center justify-between bg-[#F0FDF4]">
                <div>
                  <h3 className="font-bold text-sm text-[#064E3B]">{selectedProductForVariants.name}</h3>
                  <span className="text-xs font-mono text-[#64748B]">Multi-Attribute SKU Variants</span>
                </div>
                <button
                  onClick={() => setSelectedProductForVariants(null)}
                  className="p-1 rounded hover:bg-white text-[#64748B]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-3">
                {selectedProductForVariants.variants.map((v) => (
                  <div key={v.id} className="p-3 border border-[#D6D3C8] rounded-lg bg-[#FAFBF9] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[#1F2937]">{v.name}</span>
                      <Badge variant="success" size="sm">
                        Available: {v.stockAvailable}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-[#64748B]">
                      <div>
                        <span>Attribute: </span>
                        <strong className="text-[#1F2937]">{v.attributeValue}</strong>
                      </div>
                      <div>
                        <span>Variant SKU: </span>
                        <code className="text-[10px]">{v.sku}</code>
                      </div>
                      <div>
                        <span>Barcode: </span>
                        <span className="font-mono">{v.barcode}</span>
                      </div>
                      <div>
                        <span>Selling Price: </span>
                        <strong className="text-[#047857]">₹{v.price.toFixed(2)}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-[#D6D3C8] bg-[#F9FAFB] flex justify-end">
              <Button size="sm" variant="outline" onClick={() => setSelectedProductForVariants(null)}>
                Close Drawer
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      <Modal
        isOpen={isAddProductModalOpen}
        onClose={() => setIsAddProductModalOpen(false)}
        title={editingProduct ? 'Edit Product Specifications' : 'Create New Master Product'}
        subtitle="Configure SKU, UoM conversion, tax slabs, safety stock, and barcode generator"
        size="lg"
      >
        <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Product Display Name *</label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Amul Taaza Toned Milk (500ml)"
                className="w-full p-2 border border-[#D6D3C8] rounded-md focus:ring-1 focus:ring-[#047857]"
              />
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Master SKU Code *</label>
              <input
                type="text"
                required
                value={formSku}
                onChange={(e) => setFormSku(e.target.value)}
                className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono focus:ring-1 focus:ring-[#047857]"
              />
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Department Category</label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full p-2 border border-[#D6D3C8] rounded-md bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Manufacturer Brand</label>
              <select
                value={formBrand}
                onChange={(e) => setFormBrand(e.target.value)}
                className="w-full p-2 border border-[#D6D3C8] rounded-md bg-white"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Base Unit of Measurement (UoM)</label>
              <input
                type="text"
                value={formBaseUnit}
                onChange={(e) => setFormBaseUnit(e.target.value)}
                placeholder="e.g. Pouch (500ml), Tin (1L)"
                className="w-full p-2 border border-[#D6D3C8] rounded-md"
              />
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Minimum Order Qty (MOQ)</label>
              <input
                type="number"
                min={1}
                value={formMoq}
                onChange={(e) => setFormMoq(Number(e.target.value))}
                className="w-full p-2 border border-[#D6D3C8] rounded-md"
              />
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Purchase Cost (₹)</label>
              <input
                type="number"
                step="0.01"
                value={formPurchaseCost}
                onChange={(e) => setFormPurchaseCost(Number(e.target.value))}
                className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Base Selling Price (₹)</label>
              <input
                type="number"
                step="0.01"
                value={formSellingPrice}
                onChange={(e) => setFormSellingPrice(Number(e.target.value))}
                className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">MRP (Maximum Retail Price ₹)</label>
              <input
                type="number"
                step="0.01"
                value={formMrp}
                onChange={(e) => setFormMrp(Number(e.target.value))}
                className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">HSN Code (GST Compliance)</label>
              <input
                type="text"
                value={formHsnCode}
                onChange={(e) => setFormHsnCode(e.target.value)}
                className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">GST Tax Slab</label>
              <select
                value={formTaxRate}
                onChange={(e) => setFormTaxRate(Number(e.target.value))}
                className="w-full p-2 border border-[#D6D3C8] rounded-md bg-white"
              >
                <option value={0}>0% (Exempt)</option>
                <option value={5}>5% (Fresh Dairy / Paneer)</option>
                <option value={12}>12% (Ghee / Butter)</option>
                <option value={18}>18% (Ice Cream / Processed)</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Reorder Point Threshold</label>
              <input
                type="number"
                value={formReorderPoint}
                onChange={(e) => setFormReorderPoint(Number(e.target.value))}
                className="w-full p-2 border border-[#D6D3C8] rounded-md"
              />
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Storage Condition</label>
              <input
                type="text"
                value={formStorageTemp}
                onChange={(e) => setFormStorageTemp(e.target.value)}
                placeholder="e.g. 2°C - 4°C Cold Chain"
                className="w-full p-2 border border-[#D6D3C8] rounded-md"
              />
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Shelf Life (Days)</label>
              <input
                type="number"
                value={formShelfLife}
                onChange={(e) => setFormShelfLife(Number(e.target.value))}
                className="w-full p-2 border border-[#D6D3C8] rounded-md"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#D6D3C8]">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsAddProductModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" className="bg-[#047857] text-white">
              {editingProduct ? 'Save Changes' : 'Create Master SKU'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: ADD CATEGORY */}
      <Modal
        isOpen={isAddCategoryModalOpen}
        onClose={() => setIsAddCategoryModalOpen(false)}
        title="Add Product Category"
        size="md"
      >
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-medium mb-1">Category Name</label>
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="e.g. Flavoured Milk"
              className="w-full p-2 border border-[#D6D3C8] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Category Code</label>
            <input
              type="text"
              value={newCategoryCode}
              onChange={(e) => setNewCategoryCode(e.target.value)}
              placeholder="e.g. CAT-FLV-MILK"
              className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-medium mb-1">Default HSN</label>
              <input
                type="text"
                value={newCategoryHsn}
                onChange={(e) => setNewCategoryHsn(e.target.value)}
                className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Default GST Rate</label>
              <select
                value={newCategoryTax}
                onChange={(e) => setNewCategoryTax(Number(e.target.value))}
                className="w-full p-2 border border-[#D6D3C8] rounded-md bg-white"
              >
                <option value={0}>0%</option>
                <option value={5}>5%</option>
                <option value={12}>12%</option>
                <option value={18}>18%</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t">
            <Button size="sm" variant="outline" onClick={() => setIsAddCategoryModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                if (!newCategoryName) return;
                setCategories((prev) => [
                  ...prev,
                  {
                    id: `cat-${Date.now()}`,
                    name: newCategoryName,
                    code: newCategoryCode || `CAT-${Date.now()}`,
                    description: 'Newly defined category taxonomy',
                    icon: '📦',
                    hsnDefault: newCategoryHsn,
                    taxRateDefault: newCategoryTax,
                    productCount: 0,
                    status: 'ACTIVE',
                  },
                ]);
                setIsAddCategoryModalOpen(false);
                setNewCategoryName('');
              }}
              className="bg-[#047857] text-white"
            >
              Add Category
            </Button>
          </div>
        </div>
      </Modal>

      {/* MODAL: ADD BRAND */}
      <Modal
        isOpen={isAddBrandModalOpen}
        onClose={() => setIsAddBrandModalOpen(false)}
        title="Add Manufacturer Brand"
        size="md"
      >
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-medium mb-1">Brand Name</label>
            <input
              type="text"
              value={newBrandName}
              onChange={(e) => setNewBrandName(e.target.value)}
              placeholder="e.g. Danone"
              className="w-full p-2 border border-[#D6D3C8] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Origin City / Depot</label>
            <input
              type="text"
              value={newBrandOrigin}
              onChange={(e) => setNewBrandOrigin(e.target.value)}
              placeholder="e.g. Pune, Maharashtra"
              className="w-full p-2 border border-[#D6D3C8] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Contact Details</label>
            <input
              type="text"
              value={newBrandContact}
              onChange={(e) => setNewBrandContact(e.target.value)}
              placeholder="e.g. Sales Desk (+91 98220...)"
              className="w-full p-2 border border-[#D6D3C8] rounded-md"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t">
            <Button size="sm" variant="outline" onClick={() => setIsAddBrandModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                if (!newBrandName) return;
                setBrands((prev) => [
                  ...prev,
                  {
                    id: `br-${Date.now()}`,
                    name: newBrandName,
                    code: `BR-${newBrandName.substring(0, 4).toUpperCase()}`,
                    originCity: newBrandOrigin || 'India',
                    contactPerson: newBrandContact || 'Support Desk',
                    contactPhone: '+91 90000 00000',
                    productCount: 0,
                    status: 'ACTIVE',
                  },
                ]);
                setIsAddBrandBrandOpenSafe();
              }}
              className="bg-[#047857] text-white"
            >
              Add Brand
            </Button>
          </div>
        </div>
      </Modal>

      {/* DELETION GUARD MODAL (BR-07) */}
      <Modal
        isOpen={deletionGuardModal.isOpen}
        onClose={() => setDeletionGuardModal({ isOpen: false, product: null })}
        title={deletionGuardModal.blockedReason ? 'Action Blocked: Immutable Audit Rule (BR-07)' : 'Confirm Soft Deletion'}
        size="md"
      >
        <div className="space-y-3 text-xs">
          {deletionGuardModal.blockedReason ? (
            <div className="p-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-lg text-[#991B1B] space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                <ShieldAlert className="w-5 h-5 text-[#DC2626]" /> Deletion Blocked by BR-07
              </div>
              <p>{deletionGuardModal.blockedReason}</p>
              <div className="pt-2 text-[11px] text-[#4B5563]">
                Suggested action: Set the SKU to <strong>INACTIVE</strong> to prevent new orders while keeping historical ledger integrity.
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-[#374151]">
                Are you sure you want to delete <strong>{deletionGuardModal.product?.name}</strong>?
              </p>
              <p className="text-[#64748B] text-[11px]">
                This SKU has no linked transaction history. It will be removed from catalog views.
              </p>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDeletionGuardModal({ isOpen: false, product: null })}
            >
              {deletionGuardModal.blockedReason ? 'Understood' : 'Cancel'}
            </Button>
            {!deletionGuardModal.blockedReason && (
              <Button size="sm" variant="danger" onClick={handleConfirmSoftDelete}>
                Delete Product
              </Button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );

  function setIsAddBrandBrandOpenSafe() {
    setIsAddBrandModalOpen(false);
    setNewBrandName('');
  }
};

export default ProductCatalogHub;
