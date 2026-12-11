export interface PrivateFileMetadata {
  key: string;
  contentType: string;
  size: number;
  etag?: string;
}

/**
 * Private R2 primitives for use only after the calling API route has verified
 * a Better Auth session and checked the user's role/property permissions.
 * Never expose raw R2 object keys as public URLs.
 */
export async function putPrivateFile(
  bucket: R2Bucket,
  key: string,
  body: ReadableStream | ArrayBuffer | ArrayBufferView | string,
  contentType: string,
): Promise<PrivateFileMetadata> {
  const object = await bucket.put(key, body, {
    httpMetadata: { contentType },
  });

  return {
    key: object.key,
    contentType,
    size: object.size,
    etag: object.httpEtag,
  };
}

export async function getPrivateFile(
  bucket: R2Bucket,
  key: string,
): Promise<R2ObjectBody | null> {
  return bucket.get(key);
}

export async function deletePrivateFile(
  bucket: R2Bucket,
  key: string,
): Promise<void> {
  await bucket.delete(key);
}
