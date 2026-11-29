package auth

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5/pgconn"
	"golang.org/x/crypto/bcrypt"
)

var (
	ErrPasswordTooShort       = errors.New("Password must be at least 8 characters long")
	ErrEmailAlreadyRegistered = errors.New("Email already registered")
	ErrUsernameAlreadyTaken   = errors.New("Username already taken!")
)

type Service struct {
	repo      *Repository
	JwtSecret string
}

func NewService(repo *Repository, JwtSecret string) *Service {
	return &Service{
		repo:      repo,
		JwtSecret: JwtSecret,
	}
}

func (s *Service) Register(ctx context.Context, req RegisterRequest) (*User, error) {
	if len(req.Password) < 8 {
		return nil, ErrPasswordTooShort
	}

	hashed, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	user := &User{
		Username: req.Username,
		Email:    req.Email,
		Password: string(hashed),
	}

	if err := s.repo.CreateUser(ctx, user); err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			if pgErr.ConstraintName == "users_username_key" {
				return nil, ErrUsernameAlreadyTaken
			}

			return nil, ErrEmailAlreadyRegistered
		}

		return nil, err
	}

	return user, nil
}
