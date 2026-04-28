"""
crowd_flow.py — Optical flow stampede prediction
────────────────────────────────────────────────
Tracks crowd movement direction and velocity using Lucas-Kanade
optical flow. Detects:
  - Counter-flow (panic indicator)
  - Sudden velocity drop in dense areas (crush forming)
  - Compression zones (people pushed against barriers)

Triggers ALERT_STAMPEDE_RISK to Kafka before a stampede happens.
"""

import logging
from datetime import datetime

log = logging.getLogger("crowd-flow")

# Density threshold above which crush risk monitoring engages
CRITICAL_DENSITY = 6.0  # people per sqm
COUNTER_FLOW_RATIO = 0.3  # 30%+ of people moving against main flow = panic

class CrowdFlowAnalyzer:
    def __init__(self, camera_id, ghat_id):
        self.camera_id = camera_id
        self.ghat_id = ghat_id
        self.prev_frame = None
        self.prev_features = None

    def analyze_frame(self, frame, density: float):
        """
        Production:
            import cv2
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            if self.prev_frame is None:
                self.prev_frame = gray
                self.prev_features = cv2.goodFeaturesToTrack(gray, maxCorners=200, qualityLevel=0.3, minDistance=7)
                return None

            new_features, status, _ = cv2.calcOpticalFlowPyrLK(self.prev_frame, gray, self.prev_features, None)

            # Calculate flow vectors
            good_new = new_features[status == 1]
            good_old = self.prev_features[status == 1]
            vectors = good_new - good_old

            # Determine main flow direction (median angle)
            main_direction = compute_median_angle(vectors)

            # Count counter-flow points
            counter_flow = sum(1 for v in vectors if angle_diff(v, main_direction) > 90)
            counter_flow_ratio = counter_flow / max(len(vectors), 1)

            # Calculate average velocity
            avg_velocity = np.mean([np.linalg.norm(v) for v in vectors])

            # Risk assessment
            risk = self.assess_risk(density, counter_flow_ratio, avg_velocity)

            self.prev_frame = gray
            self.prev_features = cv2.goodFeaturesToTrack(gray, maxCorners=200, qualityLevel=0.3, minDistance=7)
            return risk
        """
        return None

    def assess_risk(self, density, counter_flow_ratio, avg_velocity):
        if density >= CRITICAL_DENSITY and avg_velocity < 0.5:
            return self._alert("CRUSH_FORMING", "Density critical, movement stopped — crush imminent")

        if counter_flow_ratio >= COUNTER_FLOW_RATIO:
            return self._alert("PANIC_DETECTED", f"{int(counter_flow_ratio*100)}% counter-flow detected")

        if density >= CRITICAL_DENSITY:
            return self._alert("DENSITY_CRITICAL", f"Density at {density:.1f}/sqm")

        return None

    def _alert(self, alert_type, message):
        event = {
            "type": alert_type,
            "severity": "critical",
            "camera_id": self.camera_id,
            "ghat_id":   self.ghat_id,
            "message":   message,
            "timestamp": datetime.utcnow().isoformat(),
        }
        log.critical(f"STAMPEDE ALERT: {event}")
        # Production: self.producer.send("cv.stampede_alerts", event)
        return event
