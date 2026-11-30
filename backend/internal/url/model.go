package url

import "time"

type Url struct {
	Id          string     `json:"id" db:"id"`
	UserId      string     `json:"user_id" db:"user_id"`
	OriginalUrl string     `json:"original_url" db:"original_url"`
	ShortUrl    string     `json:"short_url" db:"short_url"`
	ShortCode   string     `json:"short_code" db:"short_code"`
	Clicks      int        `json:"clicks" db:"clicks"`
	IsActive    bool       `json:"is_active" db:"is_active"`
	ExpiredAt   *time.Time `json:"expired_at" db:"expired_at"`
	CreatedAt   time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at" db:"updated_at"`
}
