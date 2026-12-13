# WanderWise AI

**Adventure trip planner built with Node.js and Gemini, with a Docker deployment pipeline on AWS EC2.**

[Live demo](https://wanderwise-ai-chatbot.onrender.com) · [Run locally](#quick-start) · [Deployment](#deployment) · [Terraform](terraform/main.tf)

## Tech stack

**Cloud & DevOps**

![AWS, Docker, Jenkins and Terraform](https://skillicons.dev/icons?i=aws,docker,jenkins,terraform)

**Frontend & backend**

![HTML, CSS, JavaScript, Node.js and Express](https://skillicons.dev/icons?i=html,css,js,nodejs,express)

**Monitoring & version control**

![Prometheus, Grafana, Git and GitHub](https://skillicons.dev/icons?i=prometheus,grafana,git,github)

**AI integration**

![Google Gemini](https://img.shields.io/badge/Google_Gemini-5846BA?style=for-the-badge&logo=googlegemini&logoColor=white)

## Planner preview

![WanderWise trip planner](public/img/preview-home.png)

## Try a trip

> Plan a four-day trip to Manali for two people with a total budget of ₹15,000. Include one beginner-friendly hike, a rainy-day alternative and a daily cost breakdown.

Choose a suggested trip or write your own. Add the duration, group size and budget to get a day-by-day itinerary with activity ideas, packing tips and estimated costs. Each request starts a fresh conversation, so include all constraints when revising a plan. Check prices, weather and trail conditions before travelling.

<details>
<summary>About and contact pages</summary>

| About | Contact |
|---|---|
| ![About WanderWise](public/img/preview-about.png) | ![EmailJS contact form](public/img/preview-contact.png) |

</details>

## How it works

The [Express server](index.js) renders EJS pages and sends trip requests to Gemini 2.5 Flash-Lite. The browser sends a message to Express, keeping the Gemini key on the server. The contact form uses EmailJS separately.

```mermaid
flowchart LR
    A[Browser] -->|POST /chat| B[Express]
    B -->|Trip request| C[Gemini]
    C -->|Itinerary| B
    B -->|JSON reply| A
```

## Quick start

Install Git, Node.js and npm. Create a [Gemini API key](https://aistudio.google.com/apikey) for chat requests.

```bash
git clone https://github.com/AnupPandey04/WanderWise-AI---chatbot.git
cd WanderWise-AI---chatbot
```

Create a local `.env` file in the project root and replace the placeholder. Keep this file out of version control.

```dotenv
GEMINI_API_KEY=your_key_here
```

Choose one way to start the app, then open [localhost:3000](http://localhost:3000).

**Node.js**

```bash
npm ci
npm start
```

**Docker**

```bash
docker build -t wanderwise .
docker run --rm --env-file .env -p 3000:3000 wanderwise
```

### Verify the app

| Endpoint | What to check |
|---|---|
| [GET /health](http://localhost:3000/health) | A JSON status confirms that Express is running. |
| POST /chat | Send a JSON message and check the `reply` field for an itinerary. |

```bash
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Plan a two-day hiking trip near Manali."}'
```

A healthy server can still encounter Gemini quota or service errors. The chat endpoint currently returns these messages in the reply body with HTTP 200, so inspect the content when testing.

## Deployment

The public demo runs on Render. The AWS setup demonstrates automated container deployment and host monitoring on a separate EC2 instance in Mumbai.

```mermaid
flowchart TD
    G[Push to main] -->|GitHub webhook| J[Jenkins]
    J --> B[Build Docker image]
    B --> R[Replace container on EC2]
    T[Terraform] -->|Manages instance| E[EC2 host]
    E -->|Runs| R
    E --> N[Node Exporter]
    P[Prometheus] -->|Scrapes metrics| N
    D[Grafana] -->|Queries| P
```

### Jenkins pipeline

The [Jenkinsfile](Jenkinsfile) checks out `main`, builds the [Docker image](Dockerfile), stops and removes the previous container, cleans up unused Docker resources and starts the replacement. Jenkins supplies `GEMINI_API_KEY` from its credentials store and maps host port `80` to container port `3000`.

The replacement strategy can briefly interrupt traffic. The pipeline currently has no automated test or rollback stage.

### Infrastructure and monitoring

The [Terraform configuration](terraform/main.tf) manages an existing EC2 instance imported into state. It references the existing network and security group. To review the configuration locally, run the following from the repository root.

```bash
cd terraform
terraform init
terraform validate
```

For an existing deployment, import the instance only if it is absent from the selected state. Use your own instance ID and review `terraform plan` before applying changes. Keep credentials and state files private.

Prometheus collects CPU, memory, disk, network and uptime metrics from Node Exporter. Grafana displays these host metrics. Chat latency and Gemini success rates require separate application instrumentation.

---

Built by **Anup Pandey** · [GitHub](https://github.com/AnupPandey04) · [LinkedIn](https://www.linkedin.com/in/anup-pandey-/) · [MIT License](LICENSE)
