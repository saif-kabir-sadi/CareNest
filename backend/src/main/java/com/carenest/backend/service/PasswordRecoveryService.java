package com.carenest.backend.service;

import com.carenest.backend.exception.BadRequestException;
import com.carenest.backend.model.PasswordRecoveryTicket;
import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.PasswordRecoveryTicketRepository;
import com.carenest.backend.repository.UserRepository;
import com.carenest.backend.security.CredentialStamp;
import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Locale;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

@Service
public class PasswordRecoveryService {
    private static final Logger LOGGER = LoggerFactory.getLogger(PasswordRecoveryService.class);
    private final SecureRandom random = new SecureRandom();
    private final ThreadPoolExecutor delivery = new ThreadPoolExecutor(1, 2, 10, TimeUnit.SECONDS,
            new ArrayBlockingQueue<>(128), Thread.ofPlatform().daemon().name("password-recovery-", 1).factory());
    private final UserRepository users;
    private final PasswordRecoveryTicketRepository tickets;
    private final PasswordEncoder passwords;
    private final TransactionTemplate transaction;
    private final ObjectProvider<JavaMailSender> mail;
    private final String origin;
    private final String sender;

    public PasswordRecoveryService(UserRepository users, PasswordRecoveryTicketRepository tickets,
                                   PasswordEncoder passwords, PlatformTransactionManager transactions,
                                   ObjectProvider<JavaMailSender> mail,
                                   @Value("${RECOVERY_PUBLIC_ORIGIN:}") String origin,
                                   @Value("${RECOVERY_FROM_EMAIL:}") String sender) {
        this.users = users;
        this.tickets = tickets;
        this.passwords = passwords;
        this.transaction = new TransactionTemplate(transactions);
        this.mail = mail;
        this.origin = origin;
        this.sender = sender;
    }

    public boolean enabled() {
        return !origin.isBlank() && !sender.isBlank() && mail.getIfAvailable() != null;
    }

    public void request(String email) {
        if (!enabled()) {
            return;
        }
        String normalized = email.strip().toLowerCase(Locale.ROOT);
        try {
            delivery.execute(() -> deliver(normalized));
        } catch (RejectedExecutionException ex) {
            LOGGER.warn("security_event=password_recovery_queue_full");
        }
    }

    public void reset(String token, String password) {
        if (!enabled()) {
            throw invalidToken();
        }
        String digest = CredentialStamp.sha256(token);
        String passwordHash = passwords.encode(password);
        Long userId = transaction.execute(status -> {
            Long patientId = tickets.findById(digest).orElseThrow(this::invalidToken).patientId();
            User user = users.findLockedById(patientId).filter(this::eligible).orElseThrow(this::invalidToken);
            if (tickets.consume(digest, Instant.now()) != 1) {
                throw invalidToken();
            }
            user.setPasswordHash(passwordHash);
            users.save(user);
            return user.getId();
        });
        LOGGER.info("security_event=patient_password_reset actorId={}", userId);
    }

    private void deliver(String email) {
        try {
            byte[] secret = new byte[32];
            random.nextBytes(secret);
            String token = Base64.getUrlEncoder().withoutPadding().encodeToString(secret);
            String digest = CredentialStamp.sha256(token);
            String recipient = transaction.execute(status -> {
                var user = users.findByEmailIgnoreCase(email).filter(this::eligible)
                        .flatMap(patient -> users.findLockedById(patient.getId())).filter(this::eligible);
                if (user.isEmpty()) {
                    return null;
                }
                User patient = user.get();
                tickets.deleteForPatient(patient.getId());
                tickets.save(new PasswordRecoveryTicket(digest, patient, Instant.now().plus(Duration.ofMinutes(20))));
                return patient.getEmail();
            });
            if (recipient != null) {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setFrom(sender);
                message.setTo(recipient);
                message.setSubject("Reset your CareNest password");
                message.setText("Use this one-time link within 20 minutes to set a new patient account password.\n\n"
                        + origin + "/reset-password#token=" + token + "\n\n"
                        + "If you did not request a reset, you can ignore this email.");
                mail.getObject().send(message);
            }
        } catch (RuntimeException ex) {
            LOGGER.warn("security_event=password_recovery_delivery_failed type={}", ex.getClass().getSimpleName());
        }
    }

    private boolean eligible(User user) {
        return user.isActive() && user.getRole() == Role.PATIENT;
    }

    private BadRequestException invalidToken() {
        return new BadRequestException("This password reset link is invalid or expired");
    }

    @PreDestroy
    void stopDelivery() {
        delivery.shutdownNow();
    }
}
