package auth

import (
	"context"
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"golang.org/x/crypto/bcrypt"
)

var (
	ErrPasswordTooShort       = errors.New("Password must be at least 8 characters long")
	ErrEmailAlreadyRegistered = errors.New("Email already registered")
	ErrUsernameAlreadyTaken   = errors.New("Username already taken!")
	ErrInvalidCredentials     = errors.New("Invalid email or password")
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

func (s *Service) Login(ctx context.Context, req LoginRequest) (string, *User, error) {
	user, err := s.repo.GetUserByEmail(ctx, req.Email)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", nil, ErrInvalidCredentials
	}

	if err != nil {
		return "", nil, err
	}

	if bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)) != nil {
		return "", nil, ErrInvalidCredentials
	}

	now := time.Now()
	token, err := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id": user.Id,
		"exp":     now.Add(24 * time.Hour).Unix(),
		"iat":     now.Unix(),
	}).SignedString([]byte(s.JwtSecret))
	if err != nil {
		return "", nil, err
	}

	return token, user, nil
}
