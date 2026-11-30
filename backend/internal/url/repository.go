package url

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Repository struct {
	db *pgxpool.Pool
}

func NewRepository(db *pgxpool.Pool) *Repository {
	return &Repository{db: db}
}

func (r *Repository) Create(ctx context.Context, url *Url) error {
	query := `
		INSERT INTO url (user_id, original_url, short_code, clicks, expired_at, is_active)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id, user_id, original_url, short_code, clicks, expired_at, is_active, created_at, updated_at
	`

	err := r.db.QueryRow(ctx, query, url.UserId, url.OriginalUrl, url.ShortCode, url.Clicks, url.ExpiredAt, url.IsActive).Scan(
		&url.Id,
		&url.UserId,
		&url.OriginalUrl,
		&url.ShortCode,
		&url.Clicks,
		&url.ExpiredAt,
		&url.IsActive,
		&url.CreatedAt,
		&url.UpdatedAt,
	)

	if err != nil {
		return fmt.Errorf("INSERT error: %w", err)
	}

	return nil
}

func (r *Repository) FindById(ctx context.Context, id, userId string) (*Url, error) {
	query := `
		SELECT
			id,
			user_id,
			original_url,
			short_code,
			clicks,
			expired_at,
			is_active,
			created_at,
			updated_at
		FROM url
		WHERE id = $1 AND user_id = $2
	`

	var url Url
	err := r.db.QueryRow(ctx, query, id, userId).Scan(
		&url.Id,
		&url.UserId,
		&url.OriginalUrl,
		&url.ShortCode,
		&url.Clicks,
		&url.ExpiredAt,
		&url.IsActive,
		&url.CreatedAt,
		&url.UpdatedAt,
	)

	if err != nil {
		return nil, err
	}

	return &url, nil
}

func (r *Repository) FindByShortCode(ctx context.Context, code string) (*Url, error) {
	query := `
		SELECT
			id,
			user_id,
			original_url,
			short_code,
			clicks,
			expired_at,
			is_active,
			created_at,
			updated_at
		FROM url
		WHERE short_code = $1
	`

	var url Url
	err := r.db.QueryRow(ctx, query, code).Scan(
		&url.Id,
		&url.UserId,
		&url.OriginalUrl,
		&url.ShortCode,
		&url.Clicks,
		&url.ExpiredAt,
		&url.IsActive,
		&url.CreatedAt,
		&url.UpdatedAt,
	)

	if err != nil {
		return nil, err
	}

	return &url, nil
}

func (r *Repository) FindAllByUserId(ctx context.Context, userId string) ([]Url, error) {
	query := `
		SELECT
			id,
			user_id,
			original_url,
			short_code,
			clicks,
			expired_at,
			is_active,
			created_at,
			updated_at
		FROM url
		WHERE user_id = $1
		ORDER BY created_at DESC
	`

	rows, err := r.db.Query(ctx, query, userId)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	var urls []Url
	for rows.Next() {
		var url Url

		err := rows.Scan(
			&url.Id,
			&url.UserId,
			&url.OriginalUrl,
			&url.ShortCode,
			&url.Clicks,
			&url.ExpiredAt,
			&url.IsActive,
			&url.CreatedAt,
			&url.UpdatedAt,
		)

		if err != nil {
			return nil, err
		}

		urls = append(urls, url)
	}

	return urls, nil
}

func (r *Repository) Update(ctx context.Context, url *Url) error {
	query := `
		UPDATE url
		SET
			original_url = $1,
			short_code = $2,
			expired_at = $3,
			is_active = $4,
			updated_at = NOW()
		WHERE id = $5 AND user_id = $6
	`

	_, err := r.db.Exec(ctx, query, url.OriginalUrl, url.ShortCode, url.ExpiredAt, url.IsActive, url.Id, url.UserId)

	return err
}

func (r *Repository) Delete(ctx context.Context, id, userId string) error {
	query := `
		DELETE FROM url
		WHERE id = $1 AND user_id = $2
	`

	tag, err := r.db.Exec(ctx, query, id, userId)
	if err != nil {
		return err
	}

	if tag.RowsAffected() == 0 {
		return pgx.ErrNoRows
	}

	return nil
}

func (r *Repository) IncrementClicks(ctx context.Context, code string) error {
	query := `
		UPDATE url
		SET clicks = clicks + 1
		WHERE short_code = $1
	`
	_, err := r.db.Exec(ctx, query, code)

	return err
}
