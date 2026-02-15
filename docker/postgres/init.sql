-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create test database for integration tests
CREATE DATABASE cricket_tournament_test;
GRANT ALL PRIVILEGES ON DATABASE cricket_tournament_test TO cricket;
