package url

import "github.com/gin-gonic/gin"

func UrlRoutes(r *gin.RouterGroup, h *Handler) {
	r.POST("/", h.Create)
	r.GET("/", h.GetAll)
	r.GET("/:id", h.GetById)
	r.PUT("/:id", h.Update)
	r.DELETE("/:id", h.Delete)
}

func PublicRoutes(r *gin.Engine, h *Handler) {
	r.GET("/:code", h.Redirect)
}
