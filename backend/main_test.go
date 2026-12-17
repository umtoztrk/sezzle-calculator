package main

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"testing/iotest"
)

func TestAPI(t *testing.T) {
	api := routes(t.TempDir())
	invalid := []string{"", "null", "{", "[]", `{"operation":"add","a":1}`, `{"a":2,"b":3}`,
		`{"operation":"add","a":"1","b":3}`, `{"operation":"add","a":null,"b":1}`,
		`{"operation":"add","a":1,"b":null}`, `{"operation":"sqrt","a":4,"b":null}`,
		`{"operation":"add","a":1,"b":1,"extra":0}`, `{"operation":"sqrt","a":4} {}`,
		`{"operation":"sqrt","a":1e400}`,
		`{"operation":"add","a":true,"b":1}`, `{"operation":"add","a":1,"b":[]}`,
		`{"operation":"sqrt","a":NaN}`, `{"Operation":"sqrt","a":1}`, `{"operation":"sqrt","A":1}`}
	check := func(method, body string, status int, code string, want float64) {
		t.Helper()
		w := httptest.NewRecorder()
		api.ServeHTTP(w, httptest.NewRequest(method, "/api/v1/calculate", strings.NewReader(body)))
		if status == http.StatusMethodNotAllowed && w.Header().Get("Allow") != http.MethodPost {
			t.Error("expected Allow: POST")
		}
		var response struct {
			Error  problem
			Result *float64
		}
		if w.Code != status || w.Header().Get("Content-Type") != "application/json" || json.Unmarshal(w.Body.Bytes(), &response) != nil || response.Error.Code != code ||
			(status == http.StatusOK && (response.Result == nil || *response.Result != want)) || (status != http.StatusOK && response.Error.Message == "") {
			t.Errorf("%q: got %d %s", body, w.Code, w.Body.String())
		}
		if code == "DIVISION_BY_ZERO" && strings.TrimSpace(w.Body.String()) != `{"error":{"code":"DIVISION_BY_ZERO","message":"Cannot divide by zero."}}` {
			t.Error(w.Body.String())
		}
	}
	for _, body := range invalid {
		check("POST", body, http.StatusBadRequest, "INVALID_REQUEST", 0)
	}
	for _, method := range []string{"GET", "PUT", "DELETE", "PATCH", "OPTIONS", "HEAD"} {
		check(method, "", http.StatusMethodNotAllowed, "METHOD_NOT_ALLOWED", 0)
	}
	const sqrt = `{"operation":"sqrt","a":4}`
	body := sqrt + strings.Repeat(" ", 1024-len(sqrt))
	check("POST", body, http.StatusOK, "", 2)
	check("POST", body+" ", http.StatusRequestEntityTooLarge, "PAYLOAD_TOO_LARGE", 0)
	check("POST", sqrt+strings.Repeat(" ", 1024), http.StatusRequestEntityTooLarge, "PAYLOAD_TOO_LARGE", 0)
	check("POST", `{"operation":"ADD","a":1,"b":2}`, http.StatusBadRequest, "INVALID_OPERATION", 0)
	check("POST", `{"operation":"sqrt","a":1e-400}`, http.StatusOK, "", 0)
	check("POST", `{"operation":"divide","a":10,"b":4}`, http.StatusOK, "", 2.5)
	check("POST", `{"operation":"sqrt","a":9}`, http.StatusOK, "", 3)
	check("POST", `{"operation":"mod","a":1,"b":2}`, http.StatusBadRequest, "INVALID_OPERATION", 0)
	check("POST", `{"operation":"divide","a":1,"b":0}`, http.StatusUnprocessableEntity, "DIVISION_BY_ZERO", 0)
	check("POST", `{"operation":"sqrt","a":-1}`, http.StatusUnprocessableEntity, "INVALID_DOMAIN", 0)
	check("POST", `{"operation":"multiply","a":1e308,"b":2}`, http.StatusUnprocessableEntity, "RESULT_OUT_OF_RANGE", 0)
}

func TestReadError(t *testing.T) {
	// Even a valid JSON prefix is unsafe to use if the rest of the body could not be read.
	body := io.MultiReader(strings.NewReader(`{"operation":"sqrt","a":9}`), iotest.ErrReader(io.ErrUnexpectedEOF))
	w := httptest.NewRecorder()
	calculate(w, httptest.NewRequest(http.MethodPost, "/api/v1/calculate", body))
	if w.Code != http.StatusBadRequest || !strings.Contains(w.Body.String(), "INVALID_REQUEST") {
		t.Fatalf("got %d %s", w.Code, w.Body.String())
	}
}

func TestStatic(t *testing.T) {
	dir := t.TempDir()
	t.Setenv("STATIC_DIR", dir)
	if err := os.WriteFile(filepath.Join(dir, "index.html"), []byte("calculator"), 0600); err != nil {
		t.Fatal(err)
	}
	if err := os.Mkdir(filepath.Join(dir, "assets"), 0700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "assets", "app.css"), []byte("body{}"), 0600); err != nil {
		t.Fatal(err)
	}
	handler := newServer().Handler
	for _, tc := range []struct {
		path              string
		status            int
		contentType, body string
	}{
		{"/", http.StatusOK, "text/html", "calculator"},
		{"/assets/app.css", http.StatusOK, "text/css", "body{}"},
		{"/assets", http.StatusNotFound, "text/plain", "404 page not found"},
		{"/assets/", http.StatusNotFound, "text/plain", "404 page not found"},
		{"/api/unknown", http.StatusNotFound, "application/json", `{"error":{"code":"NOT_FOUND","message":"Not found."}}`},
	} {
		w := httptest.NewRecorder()
		handler.ServeHTTP(w, httptest.NewRequest("GET", tc.path, nil))
		if w.Code != tc.status || !strings.HasPrefix(w.Header().Get("Content-Type"), tc.contentType) || strings.TrimSpace(w.Body.String()) != tc.body {
			t.Errorf("%s: got %d %s %s", tc.path, w.Code, w.Header(), w.Body.String())
		}
	}
}
