package main

import (
	"log"
	"net/http"
	"url-shortener/config"
	"url-shortener/internal/auth"
	urlmod "url-shortener/internal/url"
	"url-shortener/pkg/database"
	"url-shortener/pkg/middleware"

	"github.com/gin-gonic/gin"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatal("Fail to load configurations: ", err)
	}

	pool, err := database.Connect(cfg.DatabaseUrl)
	if err != nil {
		log.Fatal("Fail to connect database: ", err)
	}
	defer pool.Close()

	r := gin.Default()
	api := r.Group("/api")

	api.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"message": "API is running",
			"status":  "ok",
		})
	})

	authHandler := auth.NewHandler(auth.NewService(auth.NewRepository(pool), cfg.JwtSecret))
	auth.AuthRoutes(api.Group("/auth"), authHandler)

	// URL
	urlRepo := urlmod.NewRepository(pool)
	urlService := urlmod.NewService(urlRepo, "http://localhost:"+cfg.Port)
	urlHandler := urlmod.NewHandler(urlService)

	urlGroup := api.Group("/urls")
	urlGroup.Use(middleware.AuthMiddleware(cfg))
	urlmod.UrlRoutes(urlGroup, urlHandler)

	// Public redirect
	r.GET("/:code", urlHandler.Redirect)

	log.Println("Server running on port: ", cfg.Port)
	r.Run(":" + cfg.Port)
}
