-- psql, once on a fresh PostgreSQL 16 database (ADR-004).
\set ON_ERROR_STOP on
BEGIN;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;

\getenv secret IDENTITY_DB_PASSWORD
CREATE ROLE identity LOGIN PASSWORD :'secret';
\unset secret
CREATE SCHEMA identity AUTHORIZATION identity;
ALTER ROLE identity SET search_path TO identity;

\getenv secret COMMERCE_DB_PASSWORD
CREATE ROLE commerce LOGIN PASSWORD :'secret';
\unset secret
CREATE SCHEMA commerce AUTHORIZATION commerce;
ALTER ROLE commerce SET search_path TO commerce;

\getenv secret WORKFORCE_DB_PASSWORD
CREATE ROLE workforce LOGIN PASSWORD :'secret';
\unset secret
CREATE SCHEMA workforce AUTHORIZATION workforce;
ALTER ROLE workforce SET search_path TO workforce;

\getenv secret PAYROLL_DB_PASSWORD
CREATE ROLE payroll LOGIN PASSWORD :'secret';
\unset secret
CREATE SCHEMA payroll AUTHORIZATION payroll;
ALTER ROLE payroll SET search_path TO payroll;

\getenv secret NOTIFICATION_DB_PASSWORD
CREATE ROLE notification LOGIN PASSWORD :'secret';
\unset secret
CREATE SCHEMA notification AUTHORIZATION notification;
ALTER ROLE notification SET search_path TO notification;

COMMIT;
