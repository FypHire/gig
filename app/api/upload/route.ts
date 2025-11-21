import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file size (100MB max for all files)
    const maxSize = 100 * 1024 * 1024; // 100MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File size exceeds 100MB limit" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Determine resource type based on file type - UNIVERSAL SUPPORT
    let resourceType: "image" | "video" | "raw" = "raw";
    if (file.type.startsWith("video/")) {
      resourceType = "video";
    } else if (file.type.startsWith("image/")) {
      resourceType = "image";
    } else {
      resourceType = "raw"; // For PDFs, documents, and all other files
    }

    // Determine file category for better organization
    let folder = "uploads";
    if (file.type.startsWith("image/")) {
      folder = "uploads/images";
    } else if (file.type.startsWith("video/")) {
      folder = "uploads/videos";
    } else if (file.type.includes("pdf") || file.type.includes("document") || 
                file.name.endsWith('.pdf') || file.name.endsWith('.doc') || 
                file.name.endsWith('.docx')) {
      folder = "uploads/documents";
    } else {
      folder = "uploads/files";
    }

    const result = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { 
          folder: folder,
          resource_type: resourceType,
          // Preserve original filename
          use_filename: true,
          unique_filename: true,
          // For videos, allow longer processing time
          ...(resourceType === "video" && {
            chunk_size: 6000000, // 6MB chunks for large videos
            eager: [{ format: "mp4" }] // Optimize video format
          }),
          // For raw files (documents), preserve format
          ...(resourceType === "raw" && {
            resource_type: "raw"
          })
        },
        (error, result) => {
          if (error) reject(error);
          resolve(result);
        }
      ).end(buffer);
    });

    return NextResponse.json({ 
      url: result.secure_url,
      publicId: result.public_id,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      resourceType: resourceType
    });
  } catch (error: any) {
    console.error("Cloudinary upload error:", error);
    return NextResponse.json(
      { error: "Upload failed", details: error.message }, 
      { status: 500 }
    );
  }
}
