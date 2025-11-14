import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './config';

export async function uploadFile(
  path: string,
  file: File,
  metadata?: { contentType?: string }
): Promise<string> {
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file, metadata);
  const downloadURL = await getDownloadURL(storageRef);
  return downloadURL;
}

export async function deleteFile(path: string): Promise<void> {
  const storageRef = ref(storage, path);
  await deleteObject(storageRef);
}

export function getFileUrl(path: string): string {
  const storageRef = ref(storage, path);
  // Note: This returns the reference, not the URL
  // Use getDownloadURL for actual URLs
  return storageRef.fullPath;
}




