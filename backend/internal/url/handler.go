package url

import (
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{service: service}
}

func (h *Handler) Create(c *gin.Context) {
	var req CreateUrlRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	UserId := c.GetString("user_id")

	res, err := h.service.Create(c.Request.Context(), UserId, &req)
	if err != nil {
		c.String(http.StatusInternalServerError, "ERROR: "+err.Error())
		return
	}

	c.JSON(http.StatusCreated, res)
}

func (h *Handler) GetById(c *gin.Context) {
	id := c.Param("id")

	res, err := h.service.GetById(c.Request.Context(), id, c.GetString("user_id"))
	if err != nil {
		switch {
		case errors.Is(err, ErrUrlNotfound):
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		default:
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		}
		return
	}

	c.JSON(http.StatusOK, res)
}

func (h *Handler) GetAll(c *gin.Context) {
	userId := c.GetString("user_id")

	res, err := h.service.GetAll(c.Request.Context(), userId)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": ErrInternalServer.Error()})
		return
	}

	c.JSON(http.StatusOK, res)
}

func (h *Handler) Update(c *gin.Context) {
	id := c.Param("id")
	var req UpdateUrlRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	res, err := h.service.Update(c.Request.Context(), id, c.GetString("user_id"), &req)
	if err != nil {
		switch {
		case errors.Is(err, ErrInvalidFormat):
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		case errors.Is(err, ErrUrlNotfound):
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		default:
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		}

		return
	}

	c.JSON(http.StatusOK, res)
}

func (h *Handler) Delete(c *gin.Context) {
	id := c.Param("id")

	err := h.service.Delete(c.Request.Context(), id, c.GetString("user_id"))
	if err != nil {
		if errors.Is(err, ErrUrlNotfound) {
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusInternalServerError, gin.H{"error": ErrInternalServer.Error()})
		return
	}

	c.Status(http.StatusNoContent)
}

func (h *Handler) Redirect(c *gin.Context) {
	code := c.Param("code")

	originalUrl, err := h.service.Redirect(c.Request.Context(), code)
	if err != nil {
		switch {
		case errors.Is(err, ErrUrlNotfound):
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		default:
			c.JSON(http.StatusInternalServerError, gin.H{"error": ErrInternalServer.Error()})
		}
		return
	}

	c.Redirect(http.StatusFound, originalUrl)
}
