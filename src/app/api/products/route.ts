import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectToDatabase from '../../../lib/db';
import Product from '../../../lib/models/Product';
import Vendor from '../../../lib/models/Vendor';
import { saveUploadedFiles } from '../../../lib/upload';

export const dynamic = 'force-dynamic';

export async function GET() {
  await connectToDatabase();
  // Ensure Vendor model is registered for populate
  if (!Vendor) {}
  const products = await Product.find({
    $or: [
      { approvalStatus: 'Approved' },
      { approvalStatus: { $exists: false } },
      { vendorId: { $exists: false }, approvalStatus: { $ne: 'Rejected' } },
      { vendorId: null, approvalStatus: { $ne: 'Rejected' } },
    ],
  })
    .populate('vendorId', 'businessName ownerName vendorType businessAddress status')
    .sort({ createdAt: -1 })
    .lean();

  // Order direct admin-added products first, followed by vendor-added products
  const sortedProducts = [...products].sort((a: any, b: any) => {
    const aIsVendor = a.vendorId ? 1 : 0;
    const bIsVendor = b.vendorId ? 1 : 0;
    return aIsVendor - bIsVendor;
  });

  return NextResponse.json(sortedProducts);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== 'Admin') {
    return NextResponse.json({ message: 'Unauthorized: Admin access required' }, { status: 401 });
  }

  await connectToDatabase();
  
  try {
    const formData = await request.formData();
    
    // Gather all uploaded files from 'images' and 'image' fields
    const filesFromImages = formData.getAll('images') as File[];
    const filesFromImage = formData.getAll('image') as File[];
    const allFiles = [...filesFromImages, ...filesFromImage].filter(
      (f) => f && typeof f === 'object' && typeof (f as any).size === 'number' && f.size > 0
    );

    // Existing images (if passed as JSON array or single string)
    let existingImages: string[] = [];
    const existingRaw = formData.get('existingImages');
    if (existingRaw && typeof existingRaw === 'string') {
      try {
        const parsed = JSON.parse(existingRaw);
        if (Array.isArray(parsed)) existingImages = parsed;
      } catch {
        existingImages = [existingRaw];
      }
    }

    const uploadedUrls = await saveUploadedFiles(allFiles, 'product');
    const images = [...existingImages, ...uploadedUrls];
    const imageUrl = images[0] || (formData.get('imageUrl') as string) || '';

    const rawOriginal = formData.get('originalPrice');
    const rawRating = formData.get('rating');
    let rating = 5;
    if (rawRating !== null && rawRating !== undefined && rawRating !== '') {
      const numRating = Number(rawRating);
      if (!isNaN(numRating)) {
        rating = Math.max(1, Math.min(5, Number(numRating.toFixed(1))));
      }
    }

    const payload = {
      name: formData.get('name') as string,
      slug: formData.get('slug') as string,
      description: formData.get('description') as string,
      price: Number(formData.get('price')),
      originalPrice: rawOriginal ? Number(rawOriginal) : undefined,
      productType: formData.get('productType') as string,
      stock: Number(formData.get('stock')),
      isBulkAvailable: formData.get('isBulkAvailable') === 'true',
      rating,
      reviewsCount: 0,
      imageUrl,
      images,
    };

    const product = await Product.create(payload);
    return NextResponse.json(product);
  } catch (error: any) {
    console.error("Product creation error:", error);
    return NextResponse.json({ message: error.message || 'Server Error' }, { status: 500 });
  }
}
