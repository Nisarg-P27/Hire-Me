package com.hireme.service;

import io.jsonwebtoken.io.IOException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ResumeStorageService {

  private final S3Client s3Client;

  private final S3Presigner presigner;

  @Value("${cloud.aws.s3.bucket}")
  private String bucketName;

  // 1. Upload
  public String uploadFile(UUID userId, MultipartFile file) throws IOException {
    String key = generateKey(userId);
    log.info("key - {}", key);
    try {
      PutObjectRequest request = PutObjectRequest.builder()
        .bucket(bucketName)
        .key(key)
        .contentType(file.getContentType())
        .build();

      s3Client.putObject(
        request,
        RequestBody.fromInputStream(file.getInputStream(), file.getSize())
      );

      return key;

    } catch (Exception e) {
      throw new RuntimeException("Failed to upload resume", e);
    }
  }

  // 2. Generate presigned URL
  public String generatePresignedUrl(String key) {
    GetObjectRequest getObjectRequest = GetObjectRequest.builder()
      .bucket(bucketName)
      .key(key)
      .build();

    GetObjectPresignRequest presignRequest =
      GetObjectPresignRequest.builder()
        .signatureDuration(Duration.ofMinutes(10))
        .getObjectRequest(getObjectRequest)
        .build();

    return presigner.presignGetObject(presignRequest)
      .url()
      .toString();
  }

  // 3. Delete
  public void deleteFile(String key) {
    DeleteObjectRequest request = DeleteObjectRequest.builder()
      .bucket(bucketName)
      .key(key)
      .build();

    s3Client.deleteObject(request);
  }

  // 4. Key generator
  private String generateKey(UUID userId) {

    String timestamp = String.valueOf(Instant.now().toEpochMilli());

    return String.format(
      "resumes/%s/%s_%s.pdf",
      userId,
      timestamp,
      UUID.randomUUID()

    );
  }

}
