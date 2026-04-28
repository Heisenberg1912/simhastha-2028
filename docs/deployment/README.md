# Deployment Guide

## Local Development

```bash
./scripts/setup.sh
docker-compose up -d
./scripts/migrate.sh
./scripts/seed.sh
```

Visit http://localhost:3000 for the frontend.

## Production Deployment (AWS EKS)

### 1. Provision Infrastructure

```bash
cd infrastructure/terraform
terraform init
terraform plan
terraform apply
```

This provisions:
- EKS cluster (3 nodes minimum, autoscaling to 50)
- RDS PostgreSQL (multi-AZ, 8 read replicas)
- ElastiCache Redis (12-node cluster)
- MSK (Managed Kafka, 6 brokers)
- OpenSearch (Elasticsearch managed)
- S3 buckets for media
- CloudFront CDN
- WAF + Shield

### 2. Build and Push Images

```bash
# Build all service images
./scripts/build-images.sh v1.0.0

# Push to ECR
./scripts/push-images.sh v1.0.0
```

### 3. Deploy to Kubernetes

```bash
# Configure kubectl
aws eks update-kubeconfig --name simhastha-prod --region ap-south-1

# Apply manifests in order
kubectl apply -f infrastructure/kubernetes/00-namespace.yaml
kubectl apply -f infrastructure/kubernetes/

# Verify
kubectl get pods -n simhastha
kubectl get svc -n simhastha
```

### 4. Configure DNS

Point `api.simhastha2028.in` to the LoadBalancer IP from:
```bash
kubectl get svc api-gateway -n simhastha
```

### 5. Setup WhatsApp Webhook

In Meta Developer Console:
- Webhook URL: `https://api.simhastha2028.in/whatsapp/webhook`
- Verify token: `simhastha_verify_2028`
- Subscribe to: `messages`, `message_status`

### 6. Configure Edge AI Devices

For each CCTV camera, deploy YOLOv8 inference to a Jetson:
```bash
ansible-playbook -i edge-inventory infrastructure/ansible/deploy-edge.yml
```

## Monitoring

- **Grafana**: `https://grafana.simhastha2028.in`
- **Logs**: ELK stack at `https://kibana.simhastha2028.in`
- **Alerts**: PagerDuty for SLA breaches
- **Tracing**: Jaeger for distributed traces

## Rollback Strategy

Each deployment creates a versioned revision. Rollback in 30 seconds:
```bash
kubectl rollout undo deployment/api-gateway -n simhastha
kubectl rollout status deployment/api-gateway -n simhastha
```

## Disaster Recovery

- Database backups every 4 hours to S3 (cross-region)
- RPO: 4 hours, RTO: 30 minutes
- Failover region: `ap-southeast-1` (Singapore)
- Runbook: `docs/runbooks/disaster-recovery.md`

## Pre-Event Checklist (1 week before Simhastha begins)

- [ ] Load test at 3x expected peak (7.5 Cr concurrent)
- [ ] Run chaos engineering drills
- [ ] Verify all CCTV camera feeds connected
- [ ] Test SOS flow end-to-end with police API
- [ ] Verify WhatsApp message templates approved by Meta
- [ ] Pre-warm Redis caches with ghat/camp/shuttle data
- [ ] Pre-position responders for SOS
- [ ] Brief control room operators on dashboard
- [ ] Mock disaster drills with full team
