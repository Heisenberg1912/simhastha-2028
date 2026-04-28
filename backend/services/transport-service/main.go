// Transport Service — Simhastha 2028
// Live shuttle tracking and arrival predictions

package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"time"
)

type Shuttle struct {
	ID            string    `json:"id"`
	RouteName     string    `json:"route_name"`
	CurrentLat    float64   `json:"current_lat"`
	CurrentLng    float64   `json:"current_lng"`
	NextStop      string    `json:"next_stop"`
	ETAMinutes    int       `json:"eta_minutes"`
	OccupancyPct  int       `json:"occupancy_pct"`
	UpdatedAt     time.Time `json:"updated_at"`
}

var shuttles = []Shuttle{
	{ID: "SH001", RouteName: "Zone 3 → Ram Ghat",     CurrentLat: 23.1820, CurrentLng: 75.7700, NextStop: "Stop A4", ETAMinutes: 3, OccupancyPct: 65, UpdatedAt: time.Now()},
	{ID: "SH002", RouteName: "Zone 1 → Triveni Ghat", CurrentLat: 23.1840, CurrentLng: 75.7680, NextStop: "Stop B2", ETAMinutes: 7, OccupancyPct: 40, UpdatedAt: time.Now()},
	{ID: "SH003", RouteName: "Parking → Mangalnath",  CurrentLat: 23.1860, CurrentLng: 75.7650, NextStop: "Stop C1", ETAMinutes: 5, OccupancyPct: 80, UpdatedAt: time.Now()},
}

func health(w http.ResponseWriter, _ *http.Request) {
	json.NewEncoder(w).Encode(map[string]string{"status": "ok", "service": "transport"})
}

func listShuttles(w http.ResponseWriter, _ *http.Request) {
	json.NewEncoder(w).Encode(map[string]interface{}{"shuttles": shuttles})
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8006"
	}

	http.HandleFunc("/health", health)
	http.HandleFunc("/shuttles", listShuttles)

	log.Printf("Transport Service on :%s", port)
	http.ListenAndServe(":"+port, nil)
}
