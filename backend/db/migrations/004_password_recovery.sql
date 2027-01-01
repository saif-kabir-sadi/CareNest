BEGIN;

CREATE TABLE password_recovery_tickets (
    digest varchar(64) PRIMARY KEY,
    patient_id bigint NOT NULL UNIQUE REFERENCES users (id),
    expires_at timestamp(6) with time zone NOT NULL
);

COMMIT;
