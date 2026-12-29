-- Run with psql as database administrator after all service migrations.
-- Only reads catalogs. Update expected counts with subsequent schema changes.
\set ON_ERROR_STOP on
DO $$
DECLARE
    spec record;
    other text;
    actual_tables integer;
    actual_columns integer;
    actual_fks integer;
BEGIN
    FOR spec IN SELECT * FROM (VALUES
        ('identity', 12, 75, 17),
        ('commerce', 47, 377, 56),
        ('workforce', 14, 108, 8),
        ('payroll', 7, 49, 3),
        ('notification', 2, 9, 0)
    ) AS expected(svc, tables, cols, fks)
    LOOP
        SELECT count(DISTINCT table_name), count(*) INTO actual_tables, actual_columns
        FROM information_schema.columns
        WHERE table_schema = spec.svc AND table_name <> 'flyway_schema_history';

        SELECT count(*) INTO actual_fks
        FROM pg_constraint fk
        JOIN pg_class parent ON parent.oid = fk.confrelid
        WHERE fk.contype = 'f' AND fk.connamespace = spec.svc::regnamespace
          AND parent.relnamespace = fk.connamespace;

        IF (actual_tables, actual_columns, actual_fks) <> (spec.tables, spec.cols, spec.fks) THEN
            RAISE EXCEPTION '% has % tables, % columns, % local FKs. Expected %, %, %',
                spec.svc, actual_tables, actual_columns, actual_fks, spec.tables, spec.cols, spec.fks;
        END IF;

        IF EXISTS (
            SELECT FROM pg_constraint fk
            JOIN pg_class parent ON parent.oid = fk.confrelid
            WHERE fk.contype = 'f' AND fk.connamespace = spec.svc::regnamespace
              AND parent.relnamespace <> fk.connamespace
        ) THEN
            RAISE EXCEPTION 'Cross-schema FK in %', spec.svc;
        END IF;

        FOREACH other IN ARRAY ARRAY['identity','commerce','workforce','payroll','notification']
        LOOP
            IF has_schema_privilege(spec.svc, other, 'USAGE') <> (spec.svc = other)
               OR has_schema_privilege(spec.svc, other, 'CREATE') <> (spec.svc = other) THEN
                RAISE EXCEPTION 'Unexpected schema permissions for % on %', spec.svc, other;
            END IF;
        END LOOP;
        RAISE NOTICE '% OK (% tables, % columns, % local foreign keys)',
            spec.svc, actual_tables, actual_columns, actual_fks;
    END LOOP;
END;
$$;
