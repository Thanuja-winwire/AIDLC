# Deployment Summary

- **Live URL**: http://52.20.67.9
- **Health check**: http://52.20.67.9/api/health — HTTP 200 (healthy: true)
- **Checked at**: 2026-12-05T04:53:26Z
- **Pipeline run**: https://github.com/Thanuja-winwire/AIDLC/actions/runs/47480902467 (succeeded)
- **Cloud / region**: AWS us-east-1
- **Server**: t3.micro (i-059ab29b53425fa6c), Elastic IP 52.20.67.9

## How it was deployed
The deploy script built the React frontend, packaged it with the FastAPI backend, uploaded it to the server, and ran the backend as a service behind nginx on port 80. App settings come from the two stored secrets.

## Notes
- HTTP only; no HTTPS.
- No Terraform changes were made in this stage.
