package url

import (
	"encoding/json"
	"time"
)

type CreateUrlRequest struct {
	OriginalUrl string  `json:"original_url" binding:"required,url"`
	ExpiresAt   *string `json:"expires_at,omitempty"`
}

type UpdateUrlRequest struct {
	OriginalUrl *string         `json:"original_url,omitempty"`
	ExpiresAt   json.RawMessage `json:"expires_at,omitempty"`
	IsActive    *bool           `json:"is_active,omitempty"`
}

type UrlResponse struct {
	Id          string     `json:"id"`
	OriginalUrl string     `json:"original_url"`
	ShortCode   string     `json:"short_code"`
	ShortUrl    string     `json:"short_url"`
	Clicks      int        `json:"clicks"`
	IsActive    bool       `json:"is_active"`
	ExpiresAt   *time.Time `json:"expires_at"`
	CreatedAt   time.Time  `json:"created_at"`
}
