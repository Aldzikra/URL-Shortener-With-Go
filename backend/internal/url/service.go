package url

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"math/rand"
	"net/url"
	"time"

	"github.com/jackc/pgx/v5"
)

// Variabel error
var (
	ErrInvalidFormat        = errors.New("Invalid url format")
	ErrUrlAlreadyRegistered = errors.New("URL already registered")
	ErrUrlNotfound          = errors.New("URL not found")
	ErrInternalServer       = errors.New("Internal server error")
)

type Service struct {
	repo    *Repository
	baseUrl string
}

func NewService(repo *Repository, baseUrl string) *Service {
	return &Service{repo: repo, baseUrl: baseUrl}
}

func GenerateShortCode(length int) string {
	const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

	result := make([]byte, length)

	for i := 0; i < length; i++ {
		result[i] = charset[rand.Intn(len(charset))]
	}

	return string(result)
}

func (s *Service) Create(ctx context.Context, UserId string, req *CreateUrlRequest) (*UrlResponse, error) {
	_, err := url.ParseRequestURI(req.OriginalUrl)
	if err != nil {
		return nil, ErrInvalidFormat
	}

	var shortCode string
	for {
		shortCode = GenerateShortCode(6)

		_, err := s.repo.FindByShortCode(ctx, shortCode)
		if errors.Is(err, pgx.ErrNoRows) {
			break
		}

		if err != nil {
			return nil, err
		}
	}

	link := &Url{
		UserId:      UserId,
		OriginalUrl: req.OriginalUrl,
		ShortCode:   shortCode,
		Clicks:      0,
		IsActive:    true,
	}

	if req.ExpiresAt != nil {
		expiredAt, err := time.Parse(time.RFC3339, *req.ExpiresAt)
		if err != nil {
			return nil, err
		}

		link.ExpiredAt = &expiredAt
	}

	err = s.repo.Create(ctx, link)
	if err != nil {
		return nil, err
	}

	return &UrlResponse{
		Id:          link.Id,
		OriginalUrl: link.OriginalUrl,
		ShortCode:   link.ShortCode,
		ShortUrl:    fmt.Sprintf("%s/%s", s.baseUrl, link.ShortCode),
		Clicks:      link.Clicks,
		IsActive:    link.IsActive,
		ExpiresAt:   link.ExpiredAt,
		CreatedAt:   link.CreatedAt,
	}, nil
}

func (s *Service) GetById(ctx context.Context, id, userId string) (*UrlResponse, error) {
	link, err := s.repo.FindById(ctx, id, userId)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrUrlNotfound
		}

		return nil, err
	}

	return &UrlResponse{
		Id:          link.Id,
		OriginalUrl: link.OriginalUrl,
		ShortCode:   link.ShortCode,
		ShortUrl:    fmt.Sprintf("%s/%s", s.baseUrl, link.ShortCode),
		Clicks:      link.Clicks,
		IsActive:    link.IsActive,
		ExpiresAt:   link.ExpiredAt,
		CreatedAt:   link.CreatedAt,
	}, nil
}

func (s *Service) GetAll(ctx context.Context, userId string) ([]UrlResponse, error) {
	links, err := s.repo.FindAllByUserId(ctx, userId)
	if err != nil {
		return nil, err
	}

	res := make([]UrlResponse, 0, len(links))

	for _, link := range links {
		res = append(res, UrlResponse{
			Id:          link.Id,
			OriginalUrl: link.OriginalUrl,
			ShortCode:   link.ShortCode,
			ShortUrl:    fmt.Sprintf("%s/%s", s.baseUrl, link.ShortCode),
			Clicks:      link.Clicks,
			IsActive:    link.IsActive,
			ExpiresAt:   link.ExpiredAt,
			CreatedAt:   link.CreatedAt,
		})
	}

	return res, nil
}

func (s *Service) Update(ctx context.Context, id, userId string, req *UpdateUrlRequest) (*UrlResponse, error) {
	link, err := s.repo.FindById(ctx, id, userId)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrUrlNotfound
		}

		return nil, err
	}

	if req.OriginalUrl != nil {
		_, err := url.ParseRequestURI(*req.OriginalUrl)
		if err != nil {
			return nil, ErrInvalidFormat
		}

		link.OriginalUrl = *req.OriginalUrl
	}

	if len(req.ExpiresAt) > 0 {
		if string(req.ExpiresAt) == "null" {
			link.ExpiredAt = nil
		} else {
			var expiresAt time.Time
			if err := json.Unmarshal(req.ExpiresAt, &expiresAt); err != nil {
				return nil, ErrInvalidFormat
			}

			link.ExpiredAt = &expiresAt
		}
	}

	if req.IsActive != nil {
		link.IsActive = *req.IsActive
	}

	if err = s.repo.Update(ctx, link); err != nil {
		return nil, err
	}

	return &UrlResponse{
		Id:          link.Id,
		OriginalUrl: link.OriginalUrl,
		ShortCode:   link.ShortCode,
		ShortUrl:    fmt.Sprintf("%s/%s", s.baseUrl, link.ShortCode),
		Clicks:      link.Clicks,
		IsActive:    link.IsActive,
		ExpiresAt:   link.ExpiredAt,
		CreatedAt:   link.CreatedAt,
	}, nil

}

func (s *Service) Delete(ctx context.Context, id, userId string) error {
	err := s.repo.Delete(ctx, id, userId)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrUrlNotfound
	}

	return err
}

func (s *Service) Redirect(ctx context.Context, code string) (string, error) {
	link, err := s.repo.FindByShortCode(ctx, code)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return "", ErrUrlNotfound
		}
		return "", err
	}

	if !link.IsActive {
		return "", ErrUrlNotfound
	}

	if link.ExpiredAt != nil && !link.ExpiredAt.After(time.Now()) {
		return "", ErrUrlNotfound
	}

	err = s.repo.IncrementClicks(ctx, code)
	if err != nil {
		return "", err
	}

	return link.OriginalUrl, nil
}
