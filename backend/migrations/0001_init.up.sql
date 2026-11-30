CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    username      varchar(30)  NOT NULL UNIQUE CHECK (length(username) >= 3),
    email         varchar(100) NOT NULL UNIQUE,
    password      text         NOT NULL,
    created_at    timestamptz  NOT NULL DEFAULT now(),
    updated_at    timestamptz  NOT NULL DEFAULT now()
);  

CREATE TABLE url (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    original_url   text NOT NULL,
    short_code     varchar(10) NOT NULL UNIQUE,
    clicks         integer NOT NULL DEFAULT 0,
    is_active      boolean NOT NULL DEFAULT true,
    expired_at     timestamptz,
    created_at     timestamptz NOT NULL DEFAULT now(),
    updated_at     timestamptz NOT NULL DEFAULT now()
)