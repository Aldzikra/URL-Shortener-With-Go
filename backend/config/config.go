package config

import (
	"errors"
	"log"
	"os"
	"strings"

	"github.com/joho/godotenv"
)

type Config struct {
	Port        string
	DatabaseUrl string
	JwtSecret   string
	BaseUrl     string
}

func Load() (*Config, error) {
	var err error = godotenv.Load()

	if err != nil {
		log.Println("Warning: .env not found, using environtment variables")
	}

	var cfg *Config = &Config{
		Port:        os.Getenv("PORT"),
		DatabaseUrl: os.Getenv("DATABASE_URL"),
		JwtSecret:   os.Getenv("JWT_SECRET"),
		BaseUrl:     strings.TrimRight(os.Getenv("BASE_URL"), "/"),
	}

	if cfg.Port == "" {
		cfg.Port = "5000"
	}

	if cfg.BaseUrl == "" {
		cfg.BaseUrl = "http://localhost:" + cfg.Port
	}

	if cfg.JwtSecret == "" {
		return nil, errors.New("JWT Secret is not set!")
	}

	return cfg, nil
}
