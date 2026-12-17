package main

import (
	"encoding/json"
	"errors"
	"io"
	"io/fs"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"calculator/calc"
)

type problem struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

func fail(w http.ResponseWriter, status int, code, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]problem{"error": {code, message}})
}

// Decode into a map so names are case-sensitive and null differs from an omitted b.
func operands(body []byte) (string, float64, float64, bool) {
	var fields map[string]any
	if json.Unmarshal(body, &fields) != nil {
		return "", 0, 0, false
	}
	op, _ := fields["operation"].(string)
	a, hasA := fields["a"].(float64)
	if op == "sqrt" {
		return op, a, 0, hasA && len(fields) == 2
	}
	b, hasB := fields["b"].(float64)
	return op, a, b, op != "" && hasA && hasB && len(fields) == 3
}

const invalidRequest = "Provide an operation and numeric operands. Square root takes only a."

func calculate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.Header().Set("Allow", http.MethodPost)
		fail(w, http.StatusMethodNotAllowed, "METHOD_NOT_ALLOWED", "Use POST.")
		return
	}
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1024))
	if err != nil {
		var tooLarge *http.MaxBytesError
		if errors.As(err, &tooLarge) {
			fail(w, http.StatusRequestEntityTooLarge, "PAYLOAD_TOO_LARGE", "Request body exceeds 1024 bytes.")
			return
		}
		fail(w, http.StatusBadRequest, "INVALID_REQUEST", invalidRequest)
		return
	}
	op, a, b, valid := operands(body)
	if !valid {
		fail(w, http.StatusBadRequest, "INVALID_REQUEST", invalidRequest)
		return
	}
	result, err := calc.Calculate(op, a, b)
	switch err {
	case calc.ErrOperation:
		fail(w, http.StatusBadRequest, "INVALID_OPERATION", "Unknown operation.")
	case calc.ErrZero:
		fail(w, http.StatusUnprocessableEntity, "DIVISION_BY_ZERO", "Cannot divide by zero.")
	case calc.ErrDomain:
		fail(w, http.StatusUnprocessableEntity, "INVALID_DOMAIN", "No real result for these inputs.")
	case calc.ErrRange:
		fail(w, http.StatusUnprocessableEntity, "RESULT_OUT_OF_RANGE", "Result is outside the supported range.")
	default:
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]float64{"result": result})
	}
}

func routes(dir string) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/v1/calculate", calculate)
	mux.HandleFunc("/api/", func(w http.ResponseWriter, r *http.Request) {
		fail(w, http.StatusNotFound, "NOT_FOUND", "Not found.")
	})
	public := os.DirFS(dir)
	files := http.FileServerFS(public)
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		path := strings.TrimPrefix(r.URL.Path, "/")
		if path == "" {
			path = "index.html"
		}
		info, err := fs.Stat(public, path)
		if err != nil || info.IsDir() {
			http.NotFound(w, r)
			return
		}
		files.ServeHTTP(w, r)
	})
	return mux
}

func newServer() *http.Server {
	dir := os.Getenv("STATIC_DIR")
	if dir == "" {
		dir = "../frontend/dist"
	}
	return &http.Server{Addr: ":8080", Handler: routes(dir), ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second, WriteTimeout: 15 * time.Second}
}

func main() {
	server := newServer()
	log.Println("Calculator listening on :8080")
	log.Fatal(server.ListenAndServe())
}
