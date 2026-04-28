// Navigation Service — Simhastha 2028
// ─────────────────────────────────────
// Crowd-aware A* pathfinding from user GPS to selected ghat.
// Routes avoid dense zones using live density data from Crowd Service.
// Recalculates every 60 seconds as crowd density shifts.
//
// Tech: Go + chi router (production: integrates with OSRM or Valhalla)

package main

import (
	"encoding/json"
	"fmt"
	"log"
	"math"
	"net/http"
	"os"
)

type Location struct {
	Lat float64 `json:"lat"`
	Lng float64 `json:"lng"`
}

type RouteRequest struct {
	From     Location `json:"from"`
	To       Location `json:"to"`
	AvoidIds []string `json:"avoid_ghats,omitempty"`
}

type RouteResponse struct {
	Distance float64    `json:"distance_km"`
	Duration int        `json:"duration_minutes"`
	Path     []Location `json:"path"`
	Warnings []string   `json:"warnings"`
}

// ─── HAVERSINE DISTANCE ───
func haversine(a, b Location) float64 {
	const R = 6371.0 // Earth radius in km
	lat1, lat2 := a.Lat*math.Pi/180, b.Lat*math.Pi/180
	dLat := (b.Lat - a.Lat) * math.Pi / 180
	dLng := (b.Lng - a.Lng) * math.Pi / 180
	x := math.Sin(dLat/2)*math.Sin(dLat/2) +
		math.Cos(lat1)*math.Cos(lat2)*math.Sin(dLng/2)*math.Sin(dLng/2)
	c := 2 * math.Atan2(math.Sqrt(x), math.Sqrt(1-x))
	return R * c
}

// ─── ENDPOINTS ───
func health(w http.ResponseWriter, _ *http.Request) {
	json.NewEncoder(w).Encode(map[string]string{"status": "ok", "service": "navigation"})
}

func computeRoute(w http.ResponseWriter, r *http.Request) {
	var req RouteRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	dist := haversine(req.From, req.To)
	durationMin := int(dist / 5.0 * 60.0) // assume 5 km/h walking

	// Production: call OSRM with crowd-density-weighted edges
	// Here we return a simple straight-line approximation
	resp := RouteResponse{
		Distance: math.Round(dist*100) / 100,
		Duration: durationMin,
		Path:     []Location{req.From, req.To},
		Warnings: []string{},
	}

	// Add heat warning if route is long
	if dist > 1.5 {
		resp.Warnings = append(resp.Warnings, "Long walking distance — carry water in summer heat")
	}

	json.NewEncoder(w).Encode(resp)
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8003"
	}

	http.HandleFunc("/health", health)
	http.HandleFunc("/route", computeRoute)

	addr := fmt.Sprintf(":%s", port)
	log.Printf("Navigation Service listening on %s", addr)
	if err := http.ListenAndServe(addr, nil); err != nil {
		log.Fatal(err)
	}
}
