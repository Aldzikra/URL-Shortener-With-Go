package url

import "time"

type CreateUrlRequest struct {
	OriginalUrl string  `json:"original_url" binding:"required,url"`
	CustomAlias *string `json:"custom_alias,omitempty"`
	ExpiresAt   *string `json:"expires_at,omitempty"`
}

type UpdateUrlRequest struct {
	OriginalUrl *string    `json:"original_url,omitempty"`
	CustomAlias *string    `json:"custom_alias,omitempty"`
	ExpiresAt   *time.Time `json:"expires_at,omitempty"`
	IsActive    *bool      `json:"is_active,omitempty"`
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
