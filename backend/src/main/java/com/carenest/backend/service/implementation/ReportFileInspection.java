package com.carenest.backend.service.implementation;

import com.carenest.backend.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

@Component
class ReportFileInspection {
    private static final byte[] PNG = {(byte) 137, 80, 78, 71, 13, 10, 26, 10};
    private static final long MAX_FILE_BYTES = 10 * 1024 * 1024;
    private final String scanner;
    private final Semaphore scannerSlots = new Semaphore(2);

    ReportFileInspection(@Value("${REPORT_SCANNER_EXECUTABLE:}") String scanner, Environment environment) {
        this.scanner = scanner.strip();
        if (environment.matchesProfiles("production")
                && (this.scanner.isEmpty() || !Path.of(this.scanner).isAbsolute()
                    || !Files.isRegularFile(Path.of(this.scanner)) || !Files.isExecutable(Path.of(this.scanner)))) {
            throw new IllegalStateException("Production requires an absolute executable REPORT_SCANNER_EXECUTABLE");
        }
    }

    String inspect(Path file) throws IOException {
        long size = Files.size(file);
        if (size < 12 || size > MAX_FILE_BYTES) {
            throw new BadRequestException("Lab report size is invalid");
        }
        byte[] header;
        byte[] tail;
        try (var input = Files.newInputStream(file)) {
            header = input.readNBytes(8);
            input.skipNBytes(Math.max(0, size - header.length - 64));
            tail = input.readNBytes(64);
        }

        String type = detect(header, tail);
        if (!scanner.isEmpty()) {
            scan(file);
        }
        return type;
    }

    private String detect(byte[] header, byte[] tail) {
        if (new String(header, StandardCharsets.US_ASCII).startsWith("%PDF-")
                && new String(tail, StandardCharsets.US_ASCII).stripTrailing().endsWith("%%EOF")) {
            return "application/pdf";
        }
        if (Arrays.equals(header, PNG) && tail.length >= 8
                && Arrays.equals(Arrays.copyOfRange(tail, tail.length - 8, tail.length),
                    new byte[] {73, 69, 78, 68, (byte) 174, 66, 96, (byte) 130})) {
            return "image/png";
        }
        if (header[0] == (byte) 255 && header[1] == (byte) 216 && header[2] == (byte) 255
                && tail.length >= 2 && tail[tail.length - 2] == (byte) 255 && tail[tail.length - 1] == (byte) 217) {
            return "image/jpeg";
        }
        throw new BadRequestException("Only PDF, PNG, or JPEG report contents are allowed");
    }

    private void scan(Path file) {
        if (!scannerSlots.tryAcquire()) {
            throw scannerUnavailable();
        }
        Process process = null;
        try {
            process = new ProcessBuilder(scanner, "--no-summary", "--stream", file.toString())
                    .redirectOutput(ProcessBuilder.Redirect.DISCARD)
                    .redirectError(ProcessBuilder.Redirect.DISCARD)
                    .start();
            if (!process.waitFor(12, TimeUnit.SECONDS)) {
                throw scannerUnavailable();
            }
            int result = process.exitValue();
            if (result == 1) {
                throw new BadRequestException("The report did not pass the security scan");
            }
            if (result != 0) {
                throw scannerUnavailable();
            }
        } catch (IOException ex) {
            throw scannerUnavailable();
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw scannerUnavailable();
        } finally {
            if (process != null && process.isAlive()) {
                process.destroyForcibly();
            }
            scannerSlots.release();
        }
    }

    private ResponseStatusException scannerUnavailable() {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Report scanning unavailable. Try again later.");
    }
}
